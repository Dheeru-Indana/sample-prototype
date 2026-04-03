import React, { createContext, useContext, useState, useEffect, useRef, ReactNode, Dispatch, SetStateAction } from 'react';
import { PLANS } from '../lib/mock-data';
import { PipelineStatus } from '../lib/pipeline';
import { calculateRisk } from '../services/riskEngine';
import { generateForecast } from '../services/forecastEngine';
import { evaluateTriggers } from '../services/triggerEngine';
import { supabase } from '../lib/supabaseClient';
import { useNavigate, useLocation } from 'react-router';

interface UserData {
  name: string;
  phone: string;
  platform: string;
  city: string;
  zone: string;
  weeklyEarnings: number;
  selectedPlan: string;
  pincode?: string;
  district?: string;
  state?: string;
  zoneCode?: string;
  cityTier?: number;
  shieldScore?: number;
  consent?: boolean;
}

export interface Policy {
  id: string;
  planId: string;
  premium: number;
  coverage: number;
  maxPayout: number;
  status: 'active' | 'paused' | 'expired' | 'cancelled';
  startDate: string;
  endDate: string;
}

interface DisruptionState {
  dcs: number; // Disruption Condition Score (0-100)
  status: 'safe' | 'risk' | 'triggered';
  pipelineStatus: PipelineStatus;
  rainfall: number;
  aqi: number;
  orderDrop: number;
  insight: string;
  simulationType?: 'success' | 'fraud_fail' | 'payout_fail';
}

interface AppContextType {
  user: any | null;
  isAuthLoading: boolean;
  userData: UserData | null;
  setUserData: Dispatch<SetStateAction<UserData | null>>;
  policies: Policy[];
  addPolicy: (policy: Omit<Policy, 'id'>) => void;
  pausePolicy: (id: string) => void;
  resumePolicy: (id: string) => void;
  cancelPolicy: (id: string) => void;
  disruptionState: DisruptionState;
  setDisruptionState: Dispatch<SetStateAction<DisruptionState>>;
  isOnboarded: boolean;
  setIsOnboarded: Dispatch<SetStateAction<boolean>>;
  toggleDisruptionDemo: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<any | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const defaultUserData: UserData = {
    name: 'Ravi Kumar',
    phone: '+91 98765 43210',
    platform: 'swiggy',
    city: 'chennai',
    zone: 't-nagar',
    weeklyEarnings: 5000,
    selectedPlan: 'standard',
    pincode: '600017',
    district: 'Chennai',
    state: 'Tamil Nadu',
    zoneCode: 'TN-CH',
    cityTier: 1,
    shieldScore: 85,
    consent: true,
  };

  const [userData, setUserData] = useState<UserData | null>(defaultUserData);

  // Profile-lock cache map blocking redundant database reads upon token refreshes.
  const profileFetchLock = useRef<Record<string, UserData>>({});

  const fetchAndSyncProfile = async (sessionUser: any) => {
    if (!sessionUser) {
      setUserData(defaultUserData);
      return;
    }
    
    if (profileFetchLock.current[sessionUser.id]) {
      setUserData(profileFetchLock.current[sessionUser.id]);
      return;
    }

    try {
      const { data: existingProfile, error: fetchErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', sessionUser.id)
        .single();

      if (!existingProfile || fetchErr) {
        // Retro-insert missing profile 
        const newProfile = {
          id: sessionUser.id,
          email: sessionUser.email,
          name: sessionUser.user_metadata?.full_name || 'Gig Worker'
        };
        console.log('Attempting retro-insert to Profiles table for missing row:', newProfile);
        const { error: retroError } = await supabase.from('profiles').insert([newProfile]);
        
        if (retroError) {
          console.error("Retro Profile Insert failed (RLS violation?):", retroError);
        } else {
          console.log("Successfully retro-inserted missing Profile record");
        }
        setUserData({ ...defaultUserData, ...newProfile } as unknown as UserData);
      } else {
        // Map database back into userData keeping defaults for mock safety
        setUserData({ ...defaultUserData, ...existingProfile } as unknown as UserData);
      }
    } catch (e) {
      console.error('Failed to sync profile:', e);
    }
  };

  const [isOnboarded, setIsOnboarded] = useState(true);

  const [policies, setPolicies] = useState<Policy[]>([
    {
      id: 'pol-001',
      planId: 'standard',
      premium: 99,
      coverage: 5000,
      maxPayout: 1000,
      status: 'active',
      startDate: '2026-03-01T00:00:00Z',
      endDate: '2026-03-31T23:59:59Z',
    }
  ]);

  const addPolicy = (policyData: Omit<Policy, 'id'>) => {
    const newPolicy: Policy = {
      ...policyData,
      id: `pol-${Date.now()}`
    };
    setPolicies(prev => [...prev, newPolicy]);
  };

  const pausePolicy = (id: string) => {
    setPolicies(prev => prev.map(p => p.id === id ? { ...p, status: 'paused' } : p));
  };

  const resumePolicy = (id: string) => {
    setPolicies(prev => prev.map(p => p.id === id ? { ...p, status: 'active' } : p));
  };

  const cancelPolicy = (id: string) => {
    setPolicies(prev => prev.map(p => p.id === id ? { ...p, status: 'cancelled' } : p));
  };

  const [disruptionState, setDisruptionState] = useState<DisruptionState>({
    dcs: 35,
    status: 'safe',
    pipelineStatus: 'IDLE',
    rainfall: 2,
    aqi: 85,
    orderDrop: 5,
    insight: "Zone conditions are stable. Local algorithms predict nominal operations today.",
  });

  // Intelligence Engine Driven Simulation
  const toggleDisruptionDemo = () => {
    setDisruptionState((prev) => {
      // 1. Progress telemetric environment
      let nextTelemetry = { rainfall: 2, aqi: 85, heatIndex: 3, orderDrop: 5 };
      if (prev.status === 'safe') {
        nextTelemetry = { rainfall: 25, aqi: 245, heatIndex: 6, orderDrop: 35 };
      } else if (prev.status === 'risk') {
        nextTelemetry = { rainfall: 65, aqi: 385, heatIndex: 9, orderDrop: 72 };
      }

      // 2. Compute via Intelligence Engines
      const riskResult = calculateRisk({
        zoneId: userData?.zoneCode || 'ZONE-01',
        rainfall: nextTelemetry.rainfall,
        aqi: nextTelemetry.aqi,
        heatIndex: nextTelemetry.heatIndex,
        floodRiskScore: nextTelemetry.rainfall > 50 ? 0.8 : 0.1,
        trafficDensity: nextTelemetry.orderDrop > 30 ? 0.9 : 0.4,
        orderDropRate: nextTelemetry.orderDrop
      });

      const forecast = generateForecast({
        zoneId: userData?.zoneCode || 'ZONE-01',
        currentRainfall: nextTelemetry.rainfall,
        currentAqi: nextTelemetry.aqi,
        currentHeatIndex: nextTelemetry.heatIndex
      });

      const trigger = evaluateTriggers({
        zoneId: userData?.zoneCode || 'ZONE-01',
        rainfall: nextTelemetry.rainfall,
        aqi: nextTelemetry.aqi,
        heatIndex: nextTelemetry.heatIndex,
        orderDropRate: nextTelemetry.orderDrop,
        riskScore: riskResult.riskScore
      });

      const dcs = trigger ? trigger.DCS_score : Math.round(riskResult.riskScore * 100);
      const status = trigger ? 'triggered' : riskResult.riskLevel === 'HIGH' || riskResult.riskLevel === 'MEDIUM' ? 'risk' : 'safe';

      return {
        dcs: dcs || 35, // fallback for tiny scores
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

  // Supabase Auth Integration
  useEffect(() => {
    let mounted = true;

    const fallbackTimer = setTimeout(() => {
      if (mounted && isAuthLoading) {
         console.warn("Auth resolution timeout reached. Forcing unlock.");
         setIsAuthLoading(false);
      }
    }, 2500);

    const initAuth = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) console.error("Auth getUser error:", error);
        
        if (mounted) {
           setUser(user);
           if (user) await fetchAndSyncProfile(user);
        }
      } catch (err) {
        console.error("Auth Initialization Exception:", err);
      } finally {
        if (mounted) setIsAuthLoading(false);
      }
    };

    initAuth();

    const authListener = supabase.auth.onAuthStateChange(
      async (_event: any, session: any) => {
        if (!mounted) return;
        const sessionUser = session?.user || null;
        setUser(sessionUser);
        if (sessionUser) await fetchAndSyncProfile(sessionUser);
        setIsAuthLoading(false);
      }
    );

    return () => {
      mounted = false;
      clearTimeout(fallbackTimer);
      if (authListener?.data?.subscription) {
        authListener.data.subscription.unsubscribe();
      }
    };
  }, []);

  // Route Protection
  useEffect(() => {
    if (isAuthLoading) return; // Wait until resolved

    const isProtectedRoute = location.pathname.includes('/dashboard') || 
                             location.pathname.includes('/admin') ||
                             location.pathname.includes('/claims-history') ||
                             location.pathname.includes('/policy-management') ||
                             location.pathname.includes('/disruption-live');
                             
    if (user === null && isProtectedRoute) {
      // Double-check real storage to prevent component race conditions immediately after successful login
      supabase.auth.getSession().then(({ data: { session } }) => {
         if (!session) {
           navigate('/onboarding/phone', { replace: true });
         } else {
           setUser(session.user);
         }
      });
    }
  }, [user, location.pathname, navigate, isAuthLoading]);

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
        <p className="text-muted-foreground font-medium animate-pulse">Loading Secure Environment...</p>
      </div>
    );
  }

  return (
    <AppContext.Provider
      value={{
        user,
        isAuthLoading,
        userData,
        setUserData,
        policies,
        addPolicy,
        pausePolicy,
        resumePolicy,
        cancelPolicy,
        disruptionState,
        setDisruptionState,
        isOnboarded,
        setIsOnboarded,
        toggleDisruptionDemo,
      }}
    >
      {children}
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
