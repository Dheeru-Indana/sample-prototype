import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Bell, Shield, Activity, FileText, Settings, Eye, TrendingUp, Sparkles, LogOut, X, Wallet, Building, MapPin, Monitor } from 'lucide-react';
import { motion, animate, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { PLANS } from '../../../constants/plans';
import { supabase } from '../../lib/supabaseClient';
import { cn } from '../../components/ui/utils';


export default function Dashboard() {
  const navigate = useNavigate();
  const { userData, setUserData, disruptionState, toggleDisruptionDemo, policies, logout, user, notifications } = useApp();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [dashboardPayouts, setDashboardPayouts] = useState<any[]>([]);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [policyChecked, setPolicyChecked] = useState(false);
  const [modalSelectedPlan, setModalSelectedPlan] = useState<any>(null);
  const [activating, setActivating] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });

  useEffect(() => {
    if (!user || policyChecked) return;

    const checkPolicy = async () => {
      try {
        const { data, error } = await supabase
          .from('policies')
          .select('id, status')
          .eq('user_id', user.id)
          .eq('status', 'ACTIVE')
          .maybeSingle();

        setPolicyChecked(true);

        if (!data && !error) {
          setShowPlanModal(true);
        }
      } catch (err) {
        setPolicyChecked(true);
      }
    };
    checkPolicy();
  }, [user, policyChecked]);

  const handleActivatePlan = async () => {
    if (!modalSelectedPlan || !user) return;

    if (!userData?.upi_id || userData.upi_id.trim() === '') {
      setToast({
        show: true,
        message: 'UPI ID is required to activate your shield. Please set it in Settings.',
        type: 'error'
      });
      return;
    }

    setActivating(true);

    try {
      const { data: existing } = await supabase
        .from('policies')
        .select('id')
        .eq('user_id', user.id)
        .eq('status', 'ACTIVE')
        .maybeSingle();

      if (existing) {
        setPolicyChecked(true);
        setShowPlanModal(false);
        return;
      }

      const { error } = await supabase.from('policies').insert({
        user_id: user.id,
        plan_name: modalSelectedPlan.name,
        premium: modalSelectedPlan.price,
        coverage: modalSelectedPlan.coverage,
        status: 'ACTIVE'
      });

      if (error) throw error;

      setPolicyChecked(true);
      setShowPlanModal(false);
      setToast({
        show: true,
        message: `${modalSelectedPlan.name} activated successfully. You are now protected.`,
        type: 'success'
      });
    } catch (err: any) {
      console.error('Plan activation failed:', err);
      setToast({
        show: true,
        message: err?.message || 'Plan activation failed. Please try again.',
        type: 'error'
      });
    } finally {
      setActivating(false);
    }
  };

  useEffect(() => {
    if (toast.show) {
      const t = setTimeout(() => setToast({ show: false, message: '', type: '' }), 4000);
      return () => clearTimeout(t);
    }
  }, [toast.show]);

  useEffect(() => {
    async function fetchDashboardPayouts() {
      if (!user) return;
      const { data } = await supabase
        .from('payouts')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'Credited')
        .order('created_at', { ascending: false });
      if (data) setDashboardPayouts(data);
    }
    fetchDashboardPayouts();
  }, [user]);

  const activePolicy = policies.find(p => p.status === 'active') || (policies.length > 0 ? policies[0] : null);
  const selectedPlan = PLANS.find((p) => p.id === activePolicy?.plan_id || p.id === userData?.selectedPlan);
  const totalPayouts = dashboardPayouts.reduce((sum, claim) => sum + claim.amount, 0);

  const daysToRenewal = activePolicy  
    ? Math.max(0, Math.ceil((new Date(activePolicy.end_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : 0;

  const getStatusColor = () => {
    switch (disruptionState.status) {
      case 'safe':
        return 'text-accent';
      case 'risk':
        return 'text-warning';
      case 'triggered':
        return 'text-destructive';
    }
  };

  const getStatusLabel = () => {
    switch (disruptionState.status) {
      case 'safe':
        return 'All Clear';
      case 'risk':
        return 'Risk Alert';
      case 'triggered':
        return 'Payout Triggered';
    }
  };

  const getStatusBgColor = () => {
    switch (disruptionState.status) {
      case 'safe':
        return 'bg-accent';
      case 'risk':
        return 'bg-warning';
      case 'triggered':
        return 'bg-destructive';
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  } as any;
  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  } as any;

  return (
    <div className="min-h-screen bg-background pb-24 relative overflow-hidden font-sans selection:bg-primary/20">
      {/* Background ambient light */}
      <div className="absolute inset-0 bg-primary/5 pattern-dots pattern-primary/10 pattern-size-4 z-0 pointer-events-none opacity-50" />
      <div className="absolute top-0 left-0 right-0 h-[400px] bg-gradient-to-b from-primary/10 via-background to-background pointer-events-none -z-10" />

      {/* Header */}
      <div className="pt-8 px-6 pb-6 relative z-10">
        <div className="flex items-center justify-between mb-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <p className="text-sm font-medium text-muted-foreground tracking-wide mb-1">Welcome back,</p>
            <div className="flex flex-col gap-1">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">{userData?.full_name || 'Worker'}</h1>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                {userData?.platform_type && (
                  <span className="text-sm text-muted-foreground font-medium">{userData.platform_type}</span>
                )}
                {userData?.platform_type && userData?.city && <span className="text-muted-foreground/30">•</span>}
                {userData?.city && userData?.city_tier && (
                  <span className="text-sm text-foreground font-medium">
                    {userData.city} · {userData.city_tier}
                  </span>
                )}
                <span className="px-2.5 py-0.5 bg-primary/10 border border-primary/20 rounded-md text-[11px] font-bold tracking-wider uppercase text-primary ml-1 flex items-center gap-1">
                  SHIELD <span style={{ fontFamily: '"JetBrains Mono", monospace' }}>{userData?.shield_score !== undefined ? userData.shield_score : 75}</span>
                </span>
                {userData?.upi_id && (
                  <span className="text-sm text-muted-foreground/80 font-mono ml-2 border border-border/50 px-2 py-0.5 rounded-md">
                    {(() => {
                      const upi = userData.upi_id;
                      if (!upi.includes('@')) return upi;
                      const [name, provider] = upi.split('@');
                      return `${name.substring(0, 4)}***@${provider}`;
                    })()}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-2">
             <Button
               variant="ghost"
               size="icon"
               onClick={() => navigate('/notifications')}
               className="rounded-full bg-card/60 backdrop-blur-md border border-border shadow-sm hover:bg-muted text-foreground hover:scale-105 transition-all w-11 h-11 shrink-0"
             >
               <Bell className="w-5 h-5" />
               {notifications.length > 0 && <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-destructive rounded-full border border-card" />}
             </Button>
             <Button
               variant="ghost"
               size="icon"
               onClick={() => navigate('/settings')}
               className="rounded-full bg-card/60 backdrop-blur-md border border-border shadow-sm hover:bg-muted text-foreground hover:scale-105 transition-all w-11 h-11 shrink-0"
             >
               <Settings className="w-5 h-5" />
             </Button>
             <Button
               variant="ghost"
               size="icon"
               onClick={() => navigate('/app-settings')}
               className="rounded-full bg-card/60 backdrop-blur-md border border-border shadow-sm hover:bg-muted text-foreground hover:scale-105 transition-all w-11 h-11 shrink-0"
             >
               <Monitor className="w-5 h-5" />
             </Button>
             <Button
               variant="ghost"
               size="icon"
               onClick={() => setShowLogoutModal(true)}
               className="rounded-full bg-card/60 backdrop-blur-md border border-border shadow-sm hover:bg-destructive/20 text-foreground hover:text-destructive hover:scale-105 transition-all w-11 h-11 shrink-0"
             >
               <LogOut className="w-5 h-5 transition-colors" />
             </Button>
          </motion.div>
        </div>

        {/* Top Plan Banner */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="relative z-10">
          <div className="relative group perspective-1000">
             <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-accent rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-500" />
             <div className="relative bg-card rounded-[1.5rem] p-6 border border-border shadow-xl overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
                
                <div className="flex items-start justify-between relative z-10 mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-[14px] flex items-center justify-center border border-primary/20 backdrop-blur-md shadow-inner">
                      <Shield className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold text-muted-foreground tracking-wider uppercase mb-0.5">Active Shield</p>
                      <p className="font-bold text-xl text-foreground tracking-tight">{selectedPlan?.name}</p>
                    </div>
                  </div>
                  <div className="px-3 py-1 bg-accent/10 border border-accent/20 rounded-full text-xs font-bold text-accent tracking-wide shadow-sm shadow-accent/10">
                    {activePolicy?.status === 'active' ? 'ACTIVE' : activePolicy?.status === 'paused' ? 'PAUSED' : 'PENDING'}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border relative z-10">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground tracking-wider uppercase mb-1">Max Payout</p>
                    <p className="font-mono text-2xl font-bold text-foreground tracking-tight">₹{(activePolicy?.coverage || selectedPlan?.coverage || 0).toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground tracking-wider uppercase mb-1">Auto-Renews</p>
                    <p className="font-mono text-xl font-semibold text-foreground/90 tracking-tight mt-1">{daysToRenewal} Days</p>
                  </div>
                </div>
             </div>
          </div>
        </motion.div>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="px-6 space-y-6 relative z-10"
      >
        {/* Horizontal Metrics Strip */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="bg-card/80 backdrop-blur-xl border-border p-4 rounded-[1.25rem] hover:bg-card hover:shadow-lg transition-all shadow-sm">
             <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                   <TrendingUp className="w-4 h-4 text-accent" />
                </div>
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Protected</span>
             </div>
             <div className="text-xl font-bold font-mono tracking-tight text-foreground flex items-baseline">
                <span className="text-lg mr-1 text-muted-foreground">₹</span>
                <CountUp to={totalPayouts} />
             </div>
          </Card>
          <Card className="bg-card/60 backdrop-blur-xl border-white/5 p-4 rounded-[1.25rem] hover:bg-card/80 transition-colors shadow-sm">
             <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                   <Shield className="w-4 h-4 text-primary" />
                </div>
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Settled</span>
             </div>
             <div className="text-xl font-bold font-mono tracking-tight text-foreground">
                <CountUp to={dashboardPayouts.length} />
             </div>
          </Card>
          <Card className="bg-card/60 backdrop-blur-xl border-white/5 p-4 rounded-[1.25rem] hover:bg-card/80 transition-colors shadow-sm">
             <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                   <Wallet className="w-4 h-4 text-indigo-500" />
                </div>
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Weekly Earn</span>
             </div>
             <div className="text-xl font-bold font-mono tracking-tight text-foreground flex items-baseline">
                <span className="text-lg mr-1 text-muted-foreground">₹</span>
                {userData?.weekly_earnings || 0}
                <span className="text-xs text-muted-foreground ml-1">/week</span>
             </div>
          </Card>
          <Card className="bg-card/60 backdrop-blur-xl border-white/5 p-4 rounded-[1.25rem] hover:bg-card/80 transition-colors shadow-sm">
             <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
                   <Building className="w-4 h-4 text-orange-500" />
                </div>
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">City Tier</span>
             </div>
             <div className="text-lg font-bold tracking-tight text-foreground">
                {userData?.city_tier || 'Unknown'}
             </div>
          </Card>
          <Card className="bg-card/60 backdrop-blur-xl border-white/5 p-4 rounded-[1.25rem] hover:bg-card/80 transition-colors shadow-sm">
             <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-pink-500/10 flex items-center justify-center">
                   <MapPin className="w-4 h-4 text-pink-500" />
                </div>
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Area</span>
             </div>
             <div className="text-lg font-bold tracking-tight text-foreground truncate">
                {userData?.area || 'Not set'}
             </div>
          </Card>
        </motion.div>

        {/* Live Zone Status */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-card/80 backdrop-blur-xl border-border rounded-[1.5rem] relative overflow-hidden shadow-sm hover:shadow-lg transition-all">
            {disruptionState.dcs > 50 && (
               <div className={cn("absolute top-0 right-0 w-48 h-48 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none opacity-20", getStatusBgColor())} />
            )}
            <div className="flex items-center justify-between mb-8 relative z-10">
              <h3 className="text-lg font-bold tracking-tight text-foreground">Live Zone Monitor</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/disruption-live')}
                className="rounded-full bg-muted/50 backdrop-blur border-border hover:bg-muted shadow-sm text-xs font-bold text-foreground"
              >
                <Eye className="w-3.5 h-3.5 mr-1.5" />
                View Radar
              </Button>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
              {/* Circular DCS Score (Gradient Ring) */}
              <div className="relative w-40 h-40 shrink-0">
                <svg className="w-full h-full transform -rotate-90 drop-shadow-lg">
                  <defs>
                    <linearGradient id="dcsGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor={
                        disruptionState.status === 'safe' ? 'hsl(var(--accent))' :
                        disruptionState.status === 'risk' ? 'hsl(var(--warning))' : 'hsl(var(--destructive))'
                      } />
                      <stop offset="100%" stopColor={
                        disruptionState.status === 'safe' ? '#4ADE80' :
                        disruptionState.status === 'risk' ? '#FDE047' : '#FCA5A5'
                      } />
                    </linearGradient>
                    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                       <feGaussianBlur stdDeviation="4" result="blur" />
                       <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                  </defs>
                  <circle
                    cx="80"
                    cy="80"
                    r="72"
                    stroke="rgba(128,128,128,0.15)"
                    strokeWidth="14"
                    fill="transparent"
                  />
                  <motion.circle
                    cx="80"
                    cy="80"
                    r="72"
                    stroke="url(#dcsGradient)"
                    strokeWidth="14"
                    fill="transparent"
                    strokeLinecap="round"
                    filter="url(#glow)"
                    strokeDasharray={452.39} /* 2 * PI * 72 */
                    initial={{ strokeDashoffset: 452.39 }}
                    animate={{ strokeDashoffset: 452.39 - (disruptionState.dcs / 100) * 452.39 }}
                    transition={{ duration: 0.5, ease: 'backOut' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={cn('text-5xl font-extrabold tracking-tighter drop-shadow-sm', getStatusColor())}>
                    <CountUp to={disruptionState.dcs} duration={0.5} />
                  </span>
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mt-1">DCS Index</span>
                </div>
              </div>

              {/* Status Indicator & AI Insight inside Card */}
              <div className="flex-1 space-y-4 w-full">
                <div className="flex items-center justify-between p-4 bg-muted/40 rounded-2xl border border-border backdrop-blur-sm">
                  <div className="flex items-center gap-3 flex-1">
                    <div className={cn("w-2.5 h-2.5 rounded-full animate-pulse shadow-[0_0_10px_currentColor]", getStatusBgColor())} />
                    <span className="font-bold tracking-wide text-foreground">{getStatusLabel()}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleDisruptionDemo}
                    className="text-xs h-8 bg-background/50 hover:bg-background border border-border text-muted-foreground hover:text-foreground rounded-full px-4"
                  >
                    Simulate
                  </Button>
                </div>

                <div className="p-4 bg-primary/5 rounded-2xl border border-primary/20 shadow-inner flex items-start gap-4">
                   <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5 border border-primary/20">
                     <Sparkles className="w-4 h-4 text-primary" />
                   </div>
                   <p className="text-[13px] leading-relaxed text-muted-foreground tracking-wide font-medium">
                     <span className="text-primary block font-semibold mb-1">Kavach-AI Insight</span>
                     {disruptionState.insight || "Retrieving local zone telemetry predictions..."}
                   </p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Recent Payouts */}
        <motion.div variants={itemVariants}>
          <div className="flex items-center justify-between mb-4 mt-2">
            <h3 className="text-lg font-bold tracking-tight text-foreground">Recent Payouts</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/claims-history')}
              className="text-xs text-primary font-bold hover:bg-primary/10"
            >
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {dashboardPayouts.length > 0 ? (
              dashboardPayouts.slice(0, 3).map((payout) => (
                <Card key={payout.id} className="p-4 bg-card/80 backdrop-blur-xl border border-border shadow-sm rounded-2xl flex items-start gap-4 hover:bg-card transition-colors">
                  <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center shrink-0 border border-green-500/20">
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-foreground mb-0.5">{payout.reason}</p>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{new Date(payout.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} • {payout.payout_method || 'UPI'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-extrabold text-foreground" style={{ fontFamily: '"JetBrains Mono", monospace' }}>+₹{payout.amount}</p>
                    <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest bg-green-500/10 px-1.5 py-0.5 rounded-sm">Credited</span>
                  </div>
                </Card>
              ))
            ) : (
              <Card className="p-6 bg-card/60 backdrop-blur border border-border border-dashed shadow-sm rounded-2xl flex flex-col items-center justify-center text-center">
                <FileText className="w-8 h-8 text-muted-foreground/50 mb-2" />
                <p className="text-sm font-bold tracking-tight mb-1">No Recent Payouts</p>
                <p className="text-xs font-medium text-muted-foreground max-w-[200px]">Earnings credited automatically from zone disruptions will appear here.</p>
              </Card>
            )}
          </div>
        </motion.div>

      </motion.div>

      {/* Bottom Navigation */}
      <BottomNav />

      {/* Logout Modal */}
      <AnimatePresence>
        {showLogoutModal && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
              onClick={() => setShowLogoutModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-sm bg-card border border-border shadow-2xl rounded-[2rem] p-6 z-[100] flex flex-col"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center border border-destructive/20">
                  <LogOut className="w-6 h-6 text-destructive" />
                </div>
                <button 
                  onClick={() => setShowLogoutModal(false)} 
                  className="w-8 h-8 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center transition-colors border border-border"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
              <h3 className="text-xl font-bold mb-2 text-foreground">Secure Logout</h3>
              <p className="text-sm text-muted-foreground mb-6">Are you sure you want to log out of your session? You will be redirected to the landing page.</p>

              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  className="flex-1 rounded-xl h-12 border-border" 
                  onClick={() => setShowLogoutModal(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="flex-1 rounded-xl h-12 bg-destructive hover:bg-destructive/90 text-white font-bold tracking-wide border-none" 
                  onClick={async () => {
                    await logout();
                    navigate('/');
                  }}
                >
                  Logout
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Plan selection Modal */}
      {showPlanModal && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-800 font-[Plus_Jakarta_Sans]">
                Choose Your Protection Plan
              </h2>
              <p className="text-slate-500 text-sm mt-2">
                You are not covered yet. Select a plan to activate your GigKavacham shield and protect your income.
              </p>
              <div className="mt-3 inline-flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-full px-4 py-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-amber-700 text-xs font-medium">You are currently unprotected</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {PLANS.map((plan) => (
                <div
                  key={plan.id}
                  onClick={() => setModalSelectedPlan(plan)}
                  className={`relative border-2 rounded-xl p-5 cursor-pointer transition-all duration-200 ${
                    modalSelectedPlan?.id === plan.id
                      ? 'border-indigo-600 bg-indigo-50 shadow-lg scale-[1.02]'
                      : 'border-slate-200 hover:border-indigo-300 bg-white'
                  }`}
                >
                  {plan.recommended && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap">
                      Recommended
                    </div>
                  )}

                  <h3 className="font-bold text-slate-800 text-lg mb-1">{plan.name}</h3>

                  <div className="flex items-baseline gap-1 mb-3">
                    <span className="text-2xl font-bold text-indigo-600 font-[JetBrains_Mono]">
                      ₹{plan.price}
                    </span>
                    <span className="text-slate-400 text-sm">/week</span>
                  </div>

                  <div className="text-xs text-slate-500 mb-3">
                    Coverage up to{' '}
                    <span className="font-semibold text-slate-700 font-[JetBrains_Mono]">
                      ₹{plan.coverage.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="text-xs text-slate-400 mb-4">
                    Weekly payout cap:{' '}
                    <span className="font-medium text-slate-600 font-[JetBrains_Mono]">
                      ₹{plan.maxPayout.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <ul className="space-y-1.5">
                    {plan.triggers.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                        <span className="text-green-500 mt-0.5">✓</span>
                        {feature} Protection
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 text-xs text-slate-400 italic">
                    {plan.description}
                  </div>
                </div>
              ))}
            </div>

            {modalSelectedPlan && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 mb-6">
                <p className="text-sm text-indigo-800 font-medium">
                  You selected <span className="font-bold">{modalSelectedPlan.name}</span> — ₹{modalSelectedPlan.price}/week
                </p>
                <p className="text-xs text-indigo-500 mt-1">
                  Payout UPI: {userData?.upi_id || 'Not set — update in settings'}
                </p>
              </div>
            )}

            <button
              onClick={handleActivatePlan}
              disabled={!modalSelectedPlan || activating}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl transition-all duration-200 text-base flex items-center justify-center gap-2"
            >
              {activating ? (
                <>
                  <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  Activating...
                </>
              ) : (
                <>
                  🛡️ Activate {modalSelectedPlan?.name || 'Plan'} — ₹{modalSelectedPlan?.price || ''}/week
                </>
              )}
            </button>

            <p className="text-center mt-4">
              <button
                onClick={() => {
                  setShowPlanModal(false);
                  setPolicyChecked(true);
                }}
                className="text-xs text-slate-400 hover:text-slate-600 underline underline-offset-2 transition-colors"
              >
                I'll choose a plan later (not recommended)
              </button>
            </p>
          </div>
        </div>
      )}

      {toast.show && (
        <div className={`fixed bottom-6 right-6 z-[100] px-5 py-3 rounded-xl shadow-xl text-white text-sm font-medium flex items-center gap-2 transition-all ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-500'}`}>
          {toast.type === 'success' ? '✓' : '✗'} {toast.message}
        </div>
      )}
    </div>
  );
}

function CountUp({ to, duration = 0.5 }: { to: number; duration?: number }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const controls = animate(0, to, {
      duration: duration,
      onUpdate(value) {
        setValue(Math.floor(value));
      }
    });
    return () => controls.stop();
  }, [to, duration]);

  return <>{value.toLocaleString('en-IN')}</>;
}

function ActionCard({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <Card
      onClick={onClick}
      className="p-4 group cursor-pointer bg-card hover:bg-card/80 border-border hover:border-primary/50 shadow-sm hover:shadow-md rounded-[1.25rem] transition-all duration-300 active:scale-[0.98]"
    >
      <div className="flex flex-col justify-center gap-3">
        <div className="w-10 h-10 bg-muted rounded-[10px] flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors border border-border">
          {icon}
        </div>
        <span className="text-[13px] font-bold tracking-tight text-foreground/80 group-hover:text-foreground transition-colors">{label}</span>
      </div>
    </Card>
  );
}

function BottomNav() {
  const navigate = useNavigate();

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background/90 backdrop-blur-xl border-t border-border shadow-[0_-4px_24px_rgba(0,0,0,0.02)] pb-safe z-50">
      <div className="max-w-md mx-auto grid grid-cols-4 px-2 py-2">
        <NavItem
          icon={<Shield className="w-5 h-5" />}
          label="Home"
          active
          onClick={() => navigate('/dashboard')}
        />
        <NavItem
          icon={<Activity className="w-5 h-5" />}
          label="Live"
          onClick={() => navigate('/disruption-live')}
        />
        <NavItem
          icon={<FileText className="w-5 h-5" />}
          label="Claims"
          onClick={() => navigate('/claims-history')}
        />
        <NavItem
          icon={<Settings className="w-5 h-5" />}
          label="Policy"
          onClick={() => navigate('/policy-management')}
        />
      </div>
    </div>
  );
}

function NavItem({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="relative flex flex-col items-center justify-center gap-1.5 py-3 transition-colors rounded-xl hover:bg-white/5"
    >
      {active && (
         <motion.div 
           layoutId="bottomNavIndicator"
           className="absolute inset-0 bg-primary/10 rounded-xl"
           initial={false}
           transition={{ type: "spring", stiffness: 300, damping: 30 }}
         />
      )}
      <div className={cn("relative z-10 transition-colors", active ? 'text-primary' : 'text-muted-foreground')}>
        {icon}
      </div>
      <span className={cn("text-[10px] font-bold tracking-widest uppercase relative z-10 transition-colors", active ? 'text-primary' : 'text-muted-foreground')}>
         {label}
      </span>
    </button>
  );
}

