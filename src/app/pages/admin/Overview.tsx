import { useState } from 'react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { AdminLayout } from '../../components/AdminLayout';
import { TrendingUp, TrendingDown, Users, IndianRupee, AlertCircle, Activity, PlayCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { ADMIN_STATS, ADMIN_WEEKLY_PAYOUTS } from '../../lib/mock-data';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { supabase } from '../../lib/supabaseClient';

export default function AdminOverview() {
  const { setDisruptionState } = useApp();
  const navigate = useNavigate();

  const [isSimulating, setIsSimulating] = useState(false);
  const [policiesChecked, setPoliciesChecked] = useState(0);
  const [stats, setStats] = useState(ADMIN_STATS);
  
  // Natively pull operational SQL bounds avoiding strict mock data arrays
  useState(() => {
    async function fetchLiveOps() {
      const { count: policyCount } = await supabase.from('policies').select('*', { count: 'exact', head: true }).eq('status', 'active');
      const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      const { data: payouts } = await supabase.from('payouts').select('amount').eq('status', 'Credited');
      const payoutSum = payouts?.reduce((acc, curr) => acc + curr.amount, 0) || 0;
      
      setStats(prev => ({
        ...prev,
        activePolicies: policyCount || userCount || prev.activePolicies,
        totalPayouts: payoutSum > 0 ? payoutSum : prev.totalPayouts,
        claimsToday: payouts ? payouts.length : prev.claimsToday
      }));
    }
    fetchLiveOps();
  });

  const handleSimulate = (type: 'success' | 'fraud_fail' | 'payout_fail') => {
    setIsSimulating(true);
    setPoliciesChecked(0);

    let count = 0;
    const interval = setInterval(() => {
      count += Math.floor(Math.random() * 50) + 12;
      setPoliciesChecked(count);
      if (count >= 142) {
         setPoliciesChecked(142);
         clearInterval(interval);
         setIsSimulating(false);
         setDisruptionState({
             dcs: 85,
             status: 'triggered',
             pipelineStatus: 'IDLE',
             rainfall: type === 'success' ? 5 : 65,
             aqi: type === 'success' ? 420 : 85,
             orderDrop: 45,
             simulationType: type,
             insight: 'Supervised Disruption Simulation'
         });

         // Natively dispatch simulation events globally replacing static contexts
         const broadcastEvent = async () => {
             const { data: usersWithPolicies } = await supabase.from('policies').select('user_id').eq('status', 'ACTIVE');
             if (usersWithPolicies && usersWithPolicies.length > 0) {
                 const events = usersWithPolicies.map(p => ({
                     user_id: p.user_id,
                     type: type === 'success' ? 'AQI Hazard' : type === 'fraud_fail' ? 'Fraud Review' : 'Payout Failure',
                     message: type === 'success' ? 'Extreme AQI thresholds breached. Autonomous payouts initialized.' : 'Automated Review Pipeline triggered. Coverage verifying.',
                     timestamp: new Date().toISOString()
                 }));
                 await supabase.from('simulation_events').insert(events);
             }
         };
         broadcastEvent();

         toast.success('Simulation triggered! Check Worker App Live View.');
      }
    }, 50);
  };

  return (
    <AdminLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-semibold mb-2">Dashboard Overview</h1>
          <p className="text-muted-foreground">
            Real-time insights into your parametric insurance operations
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <KPICard
              title="Active Policies"
              value={stats.activePolicies.toLocaleString('en-IN')}
              icon={<Users className="w-6 h-6" />}
              trend="+12.5%"
              trendUp={true}
              color="bg-primary/10 text-primary"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <KPICard
              title="Claims Today"
              value={stats.claimsToday.toLocaleString('en-IN')}
              icon={<Activity className="w-6 h-6" />}
              trend="+8.3%"
              trendUp={true}
              color="bg-accent/10 text-accent"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <KPICard
              title="Total Payouts"
              value={`₹${(stats.totalPayouts / 100000).toFixed(1)}L`}
              icon={<IndianRupee className="w-6 h-6" />}
              trend="+15.2%"
              trendUp={true}
              color="bg-warning/10 text-warning"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <KPICard
              title="Loss Ratio"
              value={`${(stats.lossRatio * 100).toFixed(0)}%`}
              icon={<AlertCircle className="w-6 h-6" />}
              trend="-3.2%"
              trendUp={false}
              color="bg-destructive/10 text-destructive"
            />
          </motion.div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly Payouts */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="p-6">
              <h3 className="font-semibold mb-6">Weekly Payouts</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={ADMIN_WEEKLY_PAYOUTS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>

          {/* Zone Risk Trends */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="p-6">
              <h3 className="font-semibold mb-6">Zone Risk Trends</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart
                  data={[
                    { time: '00:00', risk: 30 },
                    { time: '04:00', risk: 35 },
                    { time: '08:00', risk: 45 },
                    { time: '12:00', risk: 65 },
                    { time: '16:00', risk: 75 },
                    { time: '20:00', risk: 55 },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="risk"
                    stroke="hsl(var(--accent))"
                    strokeWidth={3}
                    dot={{ fill: 'hsl(var(--accent))', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>
        </div>

        {/* Simulation Control Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65 }}
        >
          <Card className="p-6 border-primary/20 bg-primary/5">
            <div className="flex items-center gap-3 mb-6">
              <PlayCircle className="w-6 h-6 text-primary" />
              <div>
                <h3 className="font-semibold text-lg">Simulation Control Panel</h3>
                <p className="text-sm text-muted-foreground">Trigger specific scenarios to demonstrate pipeline execution</p>
              </div>
              {isSimulating && (
                <div className="ml-auto bg-primary text-primary-foreground px-4 py-2 rounded-xl flex items-center gap-2 animate-pulse">
                  <Activity className="w-5 h-5"/>
                  <span className="font-semibold">{policiesChecked}</span>
                  <span className="text-sm opacity-90">Live Policies Checked</span>
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-4 flex flex-col items-start gap-4 bg-background">
                <div>
                  <h4 className="font-semibold text-accent">Tier 3 + AQI Trigger (Success)</h4>
                  <p className="text-xs text-muted-foreground mt-1">Normal zero-touch pipeline execution and payout for a Tier 3 worker due to high AQI.</p>
                </div>
                <Button onClick={() => handleSimulate('success')} className="w-full mt-auto">Trigger Success Flow</Button>
              </Card>

              <Card className="p-4 flex flex-col items-start gap-4 bg-background">
                <div>
                  <h4 className="font-semibold text-destructive">Fraud Verification Failure</h4>
                  <p className="text-xs text-muted-foreground mt-1">Triggers pipeline but fails fraud check (e.g. GPS mismatch) → Manual Review.</p>
                </div>
                <Button variant="destructive" onClick={() => handleSimulate('fraud_fail')} className="w-full mt-auto">Trigger Fraud Flow</Button>
              </Card>

              <Card className="p-4 flex flex-col items-start gap-4 bg-background">
                <div>
                  <h4 className="font-semibold text-warning">Payout Retry Flow</h4>
                  <p className="text-xs text-muted-foreground mt-1">Passes fraud but initial UPI transfer fails. Schedules a retry.</p>
                </div>
                <Button variant="outline" className="w-full border-warning text-warning hover:bg-warning/10 mt-auto" onClick={() => handleSimulate('payout_fail')}>Trigger Retry Flow</Button>
              </Card>
            </div>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Recent Activity</h3>
            <div className="space-y-4">
              <ActivityItem
                title="High risk detected in T. Nagar"
                description="DCS reached 85, triggering 234 payouts"
                time="10 minutes ago"
                type="alert"
              />
              <ActivityItem
                title="Weekly settlement completed"
                description="₹8.2L processed across 342 claims"
                time="2 hours ago"
                type="success"
              />
              <ActivityItem
                title="New fraud pattern detected"
                description="2 claims flagged for GPS mismatch"
                time="4 hours ago"
                type="warning"
              />
            </div>
          </Card>
        </motion.div>
      </div>
    </AdminLayout>
  );
}

function KPICard({
  title,
  value,
  icon,
  trend,
  trendUp,
  color,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend: string;
  trendUp: boolean;
  color: string;
}) {
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between mb-4">
        <p className="text-sm text-muted-foreground">{title}</p>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
          {icon}
        </div>
      </div>
      <p className="text-3xl font-bold mb-2">{value}</p>
      <div className="flex items-center gap-1 text-sm">
        {trendUp ? (
          <TrendingUp className="w-4 h-4 text-accent" />
        ) : (
          <TrendingDown className="w-4 h-4 text-destructive" />
        )}
        <span className={trendUp ? 'text-accent' : 'text-destructive'}>{trend}</span>
        <span className="text-muted-foreground">vs last week</span>
      </div>
    </Card>
  );
}

function ActivityItem({
  title,
  description,
  time,
  type,
}: {
  title: string;
  description: string;
  time: string;
  type: 'alert' | 'success' | 'warning';
}) {
  const getColor = () => {
    switch (type) {
      case 'alert':
        return 'bg-destructive/10 text-destructive';
      case 'success':
        return 'bg-accent/10 text-accent';
      case 'warning':
        return 'bg-warning/10 text-warning';
    }
  };

  return (
    <div className="flex items-start gap-4 pb-4 border-b border-border last:border-0 last:pb-0">
      <div className={`w-2 h-2 rounded-full mt-2 ${getColor()}`}></div>
      <div className="flex-1">
        <p className="font-medium mb-1">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <p className="text-xs text-muted-foreground">{time}</p>
    </div>
  );
}

