import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode, Dispatch, SetStateAction } from 'react';
import { PLANS } from '../lib/mock-data';
import { PipelineStatus } from '../lib/pipeline';
import { calculateRisk } from '../services/riskEngine';
import { generateForecast } from '../services/forecastEngine';
import { evaluateTriggers } from '../services/triggerEngine';
import { supabase } from '../lib/supabaseClient';
import { useNavigate, useLocation } from 'react-router';
import { Session, User } from '@supabase/supabase-js';export interface UserData {
  id?: string;
  full_name?: string;
  phone_number?: string;
  platform_type?: string;
  city?: string;
  pincode?: string;
  area?: string;
  weekly_earnings?: number;
  upi_id?: string;
  city_tier?: string;
  shield_score?: number;
  role?: string;
  date_of_birth?: string;
  emergency_contact_phone?: string;
  selectedPlan?: string;
  profileFormComplete?: boolean;
  emergency_contact?: string;
  dob?: string;
}

export interface Policy {
  id: string;
  plan_id: string;
  plan_name?: string;
  weekly_premium?: number;
  coverage_amount?: number;
  weekly_payout_cap?: number;
  premium: number;
  coverage: number;
  max_payout: number;
  status: 'ACTIVE' | 'PAUSED' | 'EXPIRED' | 'CANCELLED' | 'PENDING CHANGE';
  start_date: string;
  end_date: string;
}

export interface AppNotification {
  id: string;
  type: string;
  message: string;
  timestamp: string;
}

interface DisruptionState {
  dcs: number;
  status: 'safe' | 'risk' | 'triggered';
  pipelineStatus: PipelineStatus;
  rainfall: number;
  aqi: number;
  orderDrop: number;
  insight: string;
  simulationType?: 'success' | 'fraud_fail' | 'payout_fail';
}

export interface AppContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<any>;
  signup: (email: string, password: string, payload: any) => Promise<any>;
  logout: () => Promise<void>;
  
  userData: UserData | null;
  setUserData: Dispatch<SetStateAction<UserData | null>>;
  policies: Policy[];
  activatePolicy: (planId: string, premium: number, coverage: number, maxPayout: number) => Promise<void>;
  pausePolicy: (id: string) => void;
  resumePolicy: (id: string) => void;
  cancelPolicy: (id: string) => void;
  disruptionState: DisruptionState;
  setDisruptionState: Dispatch<SetStateAction<DisruptionState>>;
  isOnboarded: boolean;
  setIsOnboarded: Dispatch<SetStateAction<boolean>>;
  toggleDisruptionDemo: () => void;
  fetchPolicies: () => Promise<void>;
  notifications: AppNotification[];
  refetchNotifications: () => void;
  unreadCount: number;
  markAllRead: () => Promise<void>;
  markOneRead: (notifId: string) => Promise<void>;
  activePolicy: any;
  refetchActivePolicy: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  
  // 1. ALL useState hooks first — no exceptions
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [activePolicy, setActivePolicy] = useState<any>(null);
  const [isOnboarded, setIsOnboarded] = useState(true);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [disruptionState, setDisruptionState] = useState<DisruptionState>({
    dcs: 35,
    status: 'safe',
    pipelineStatus: 'IDLE',
    rainfall: 2,
    aqi: 85,
    orderDrop: 5,
    insight: "Zone conditions are stable. Local algorithms predict nominal operations today.",
  });

  // 2. ALL useEffect hooks next — unconditionally
  useEffect(() => {
    let mounted = true;
    const safetyTimer = setTimeout(() => {
      if (mounted) setLoading(false);
    }, 5000);

    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (mounted) {
          setSession(session);
          setUser(session?.user ?? null);
        }
      } catch (error) {
        console.error('Auth init error:', error);
        if (mounted) {
          setSession(null);
          setUser(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    initAuth();

    return () => {
      mounted = false;
      clearTimeout(safetyTimer);
    };
  }, []);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setLoading(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    
    if (!user) {
      setUserData(null);
      setPolicies([]);
      return;
    }

    const fetchProfile = async () => {
      console.log('[AppContext] Fetching profile for:', user.id);

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) {
        console.error('[AppContext] Profile fetch failed:', error);
        if (mounted) setUserData(null);
        return;
      }

      console.log('[AppContext] Profile loaded:', data);
      if (mounted) {
        setUserData(data);
      }
      await fetchPolicies();
    };

    fetchProfile();

    // Fetch Notifications
    const fetchNotifications = async () => {
      if (!user) return;
      const { data } = await supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
      if (data && mounted) {
        setNotifications(data as AppNotification[]);
        setUnreadCount(data.filter((n: any) => !n.read).length);
      }
    };
    fetchNotifications();

    // Supabase Real-time Simulation Events
    const channel = supabase.channel('realtime_notifications')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, (payload) => {
        setNotifications(prev => [payload.new as AppNotification, ...prev]);
        setUnreadCount(prev => prev + 1);
      })
      .subscribe();

    return () => {
      mounted = false;
      channel.unsubscribe();
    };
  }, [user?.id]);

  const refetchNotifications = async () => {
    if (!user) return;
    try {
      const { data } = await supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
      if (data) {
        setNotifications(data as AppNotification[]);
        setUnreadCount(data.filter((n: any) => !n.read).length);
      }
    } catch (err) {}
  };

  const markAllRead = async () => {
    if (!user) return;
    await supabase.from('notifications').update({ read: true }).eq('user_id', user.id).eq('read', false);
    setUnreadCount(0);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const markOneRead = async (notifId: string) => {
    await supabase.from('notifications').update({ read: true }).eq('id', notifId);
    setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, read: true } : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const refetchActivePolicy = async () => {
    if (!user?.id) return;
    try {
      const { data, error } = await supabase
        .from('policies')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      setActivePolicy(data ?? null);
      console.log('[Policy] Fetched:', data);
    } catch (e) {
      console.error('[Policy] Fetch failed:', e);
      setActivePolicy(null);
    }
  };

  useEffect(() => {
    if (user?.id) refetchActivePolicy();
  }, [user?.id]);

  // Expose fetchPolicies
  const fetchPolicies = async () => {
    if (!user) return;
    try {
      const policyRes = await supabase.from('policies').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
      if (!policyRes.error && policyRes.data) {
        setPolicies(policyRes.data as Policy[]);
      } else {
        setPolicies([]);
      }
    } catch (err) {
      setPolicies([]);
    }
  };

  const activatePolicy = async (planId: string, premium: number, coverage: number, maxPayout: number) => {
    if (!user) return;
    const newPolicy = {
        user_id: user.id,
        plan_id: planId,
        plan_name: PLANS.find(p => p.id === planId)?.name || 'Shield',
        weekly_premium: premium,
        coverage_amount: coverage,
        weekly_payout_cap: maxPayout,
        status: 'ACTIVE',
        start_date: new Date().toISOString(),
        end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    };
    const { data, error } = await supabase.from('policies').insert([newPolicy]).select();
    if (!error && data) {
        setPolicies(prev => [...prev, data[0] as Policy]);
    }
  };

  const pausePolicy = async (id: string) => {
    const { data } = await supabase.from('policies').update({ status: 'PAUSED' }).eq('id', id).select();
    if (data) setPolicies(prev => prev.map(p => p.id === id ? data[0] : p));
  };

  const resumePolicy = async (id: string) => {
    const { data } = await supabase.from('policies').update({ status: 'ACTIVE' }).eq('id', id).select();
    if (data) setPolicies(prev => prev.map(p => p.id === id ? data[0] : p));
  };

  const cancelPolicy = async (id: string) => {
    const { data } = await supabase.from('policies').update({ status: 'CANCELLED' }).eq('id', id).select();
    if (data) setPolicies(prev => prev.map(p => p.id === id ? data[0] : p));
  };

  const toggleDisruptionDemo = () => {
    setDisruptionState((prev) => {
      let nextTelemetry = { rainfall: 2, aqi: 85, heatIndex: 3, orderDrop: 5 };
      if (prev.status === 'safe') {
        nextTelemetry = { rainfall: 25, aqi: 245, heatIndex: 6, orderDrop: 35 };
      } else if (prev.status === 'risk') {
        nextTelemetry = { rainfall: 65, aqi: 385, heatIndex: 9, orderDrop: 72 };
      }

      const riskResult = calculateRisk({
        zoneId: userData?.area || 'ZONE-01',
        rainfall: nextTelemetry.rainfall,
        aqi: nextTelemetry.aqi,
        heatIndex: nextTelemetry.heatIndex,
        floodRiskScore: nextTelemetry.rainfall > 50 ? 0.8 : 0.1,
        trafficDensity: nextTelemetry.orderDrop > 30 ? 0.9 : 0.4,
        orderDropRate: nextTelemetry.orderDrop
      });

      const forecast = generateForecast({
        zoneId: userData?.area || 'ZONE-01',
        currentRainfall: nextTelemetry.rainfall,
        currentAqi: nextTelemetry.aqi,
        currentHeatIndex: nextTelemetry.heatIndex
      });

      const trigger = evaluateTriggers({
        zoneId: userData?.area || 'ZONE-01',
        rainfall: nextTelemetry.rainfall,
        aqi: nextTelemetry.aqi,
        heatIndex: nextTelemetry.heatIndex,
        orderDropRate: nextTelemetry.orderDrop,
        riskScore: riskResult.riskScore
      });

      const dcs = trigger ? trigger.DCS_score : Math.round(riskResult.riskScore * 100);
      const status = trigger ? 'triggered' : riskResult.riskLevel === 'HIGH' || riskResult.riskLevel === 'MEDIUM' ? 'risk' : 'safe';

      return {
        dcs: dcs || 35,
        status,
        pipelineStatus: prev.status === 'risk' && trigger ? 'TRIGGERED' : 'IDLE',
        rainfall: nextTelemetry.rainfall,
        aqi: nextTelemetry.aqi,
        orderDrop: nextTelemetry.orderDrop,
        insight: trigger 
          ? `CRITICAL: Payout pipeline triggered via ${trigger.triggerType} oracle cascade. Validating data...` 
          : `${riskResult.explanation} ${forecast.insight}`
      };
    });
  };

  const login = async (email: string, password: string) => {
    return supabase.auth.signInWithPassword({ email, password });
  };

  const signup = async (email: string, password: string, payload: any) => {
    const response = await supabase.auth.signUp({ email, password });
    
    if (response.data?.user && !response.error) {
      try {
        await supabase.from('profiles').insert([
          { 
            id: response.data.user.id, 
            email: email, 
            created_at: new Date().toISOString(),
            shield_score: 75,
            ...payload
          }
        ]);
        
        const { data: verifyData, error: verifyError } = await supabase.from('profiles').select('*').eq('id', response.data.user.id).single();
        console.log('Profile saved successfully:', verifyData);
        if (verifyError) console.error('Verify failed:', verifyError);
      } catch (err) {
        console.error('Profile insert failed:', err);
      }
    }
    return response;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  };

  // 3. ALL useMemo or useCallback hooks next — unconditionally
  const contextValue = useMemo(() => ({
    user,
    session,
    loading,
    login,
    signup,
    logout,
    userData,
    setUserData,
    policies,
    activatePolicy,
    pausePolicy,
    resumePolicy,
    cancelPolicy,
    disruptionState,
    setDisruptionState,
    isOnboarded,
    setIsOnboarded,
    toggleDisruptionDemo,
    fetchPolicies,
    refetchNotifications,
    notifications,
    unreadCount,
    markAllRead,
    markOneRead,
    activePolicy,
    refetchActivePolicy
  }), [user, session, loading, userData, policies, disruptionState, isOnboarded, notifications, unreadCount, activePolicy]);

  // 4. Only ONE return at the end — no early returns before hooks
  return (
    <AppContext.Provider value={contextValue}>
      {loading ? (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
          <p className="text-muted-foreground font-medium animate-pulse">Initializing Secure Context...</p>
        </div>
      ) : (
        children
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
