import { Card } from '../../components/ui/card';
import { AdminLayout } from '../../components/AdminLayout';
import { TrendingUp, TrendingDown, Users, IndianRupee, AlertCircle, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { ADMIN_STATS, ADMIN_WEEKLY_PAYOUTS } from '../../lib/mock-data';
import { motion } from 'motion/react';

export default function AdminOverview() {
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
              value={ADMIN_STATS.activePolicies.toLocaleString('en-IN')}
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
              value={ADMIN_STATS.claimsToday.toLocaleString('en-IN')}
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
              value={`₹${(ADMIN_STATS.totalPayouts / 100000).toFixed(1)}L`}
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
              value={`${(ADMIN_STATS.lossRatio * 100).toFixed(0)}%`}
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
