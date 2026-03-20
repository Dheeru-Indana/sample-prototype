import { Card } from '../../components/ui/card';
import { AdminLayout } from '../../components/AdminLayout';
import { TrendingUp, AlertTriangle, Calendar } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { PREDICTIVE_DATA } from '../../lib/mock-data';
import { motion } from 'motion/react';
import { cn } from '../../components/ui/utils';

export default function AdminAnalytics() {
  const highRiskDays = PREDICTIVE_DATA.filter((d) => d.riskLevel === 'high').length;
  const totalExpectedClaims = PREDICTIVE_DATA.reduce((sum, d) => sum + d.expectedClaims, 0);
  const totalExpectedPayout = PREDICTIVE_DATA.reduce((sum, d) => sum + d.expectedPayout, 0);

  return (
    <AdminLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-semibold mb-2">Predictive Analytics</h1>
          <p className="text-muted-foreground">
            AI-powered forecasting for risk management
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Expected Claims (5 days)</p>
                <p className="text-3xl font-bold">{totalExpectedClaims}</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Expected Payout</p>
                <p className="text-3xl font-bold">
                  ₹{(totalExpectedPayout / 100000).toFixed(1)}L
                </p>
              </div>
              <div className="w-12 h-12 bg-warning/10 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-warning" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">High Risk Days</p>
                <p className="text-3xl font-bold">{highRiskDays}</p>
              </div>
              <div className="w-12 h-12 bg-destructive/10 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-destructive" />
              </div>
            </div>
          </Card>
        </div>

        {/* Forecast Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6">
            <h3 className="font-semibold mb-6">5-Day Claims Forecast</h3>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={PREDICTIVE_DATA}>
                <defs>
                  <linearGradient id="colorClaims" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="expectedClaims"
                  stroke="hsl(var(--primary))"
                  strokeWidth={3}
                  fill="url(#colorClaims)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Payout Forecast */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-6">
            <h3 className="font-semibold mb-6">Expected Payout Trend</h3>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={PREDICTIVE_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`}
                />
                <Line
                  type="monotone"
                  dataKey="expectedPayout"
                  stroke="hsl(var(--accent))"
                  strokeWidth={3}
                  dot={{ fill: 'hsl(var(--accent))', r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Daily Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-6">
            <h3 className="font-semibold mb-6">Daily Risk Breakdown</h3>
            <div className="space-y-3">
              {PREDICTIVE_DATA.map((day, index) => (
                <DayForecastCard key={index} day={day} />
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Alerts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Risk Alerts</h3>
            <div className="space-y-3">
              <AlertItem
                title="High risk tomorrow in T. Nagar"
                description="Expected DCS: 85+, Potential payout: ₹2.4L"
                severity="high"
              />
              <AlertItem
                title="Weather forecast: Heavy rain on Mar 23"
                description="Multiple zones at risk, prepare for high claim volume"
                severity="high"
              />
              <AlertItem
                title="AQI levels rising this week"
                description="Monitor zones with AQI coverage"
                severity="medium"
              />
            </div>
          </Card>
        </motion.div>
      </div>
    </AdminLayout>
  );
}

function DayForecastCard({ day }: { day: typeof PREDICTIVE_DATA[0] }) {
  const getRiskColor = () => {
    switch (day.riskLevel) {
      case 'low':
        return 'border-accent/20 bg-accent/5';
      case 'medium':
        return 'border-warning/20 bg-warning/5';
      case 'high':
        return 'border-destructive/20 bg-destructive/5';
    }
  };

  const getRiskBadgeColor = () => {
    switch (day.riskLevel) {
      case 'low':
        return 'bg-accent text-accent-foreground';
      case 'medium':
        return 'bg-warning text-warning-foreground';
      case 'high':
        return 'bg-destructive text-destructive-foreground';
    }
  };

  return (
    <Card className={cn('p-5', getRiskColor())}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-background rounded-xl flex items-center justify-center">
            <Calendar className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h4 className="font-semibold mb-1">{day.date}</h4>
            <p className="text-sm text-muted-foreground">
              {day.expectedClaims} expected claims • ₹{day.expectedPayout.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
        <div className={cn('px-3 py-1 rounded-full text-xs font-semibold', getRiskBadgeColor())}>
          {day.riskLevel.toUpperCase()}
        </div>
      </div>
    </Card>
  );
}

function AlertItem({
  title,
  description,
  severity,
}: {
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
}) {
  const getColor = () => {
    switch (severity) {
      case 'high':
        return 'bg-destructive/10 border-destructive/20';
      case 'medium':
        return 'bg-warning/10 border-warning/20';
      case 'low':
        return 'bg-accent/10 border-accent/20';
    }
  };

  const getIconColor = () => {
    switch (severity) {
      case 'high':
        return 'text-destructive';
      case 'medium':
        return 'text-warning';
      case 'low':
        return 'text-accent';
    }
  };

  return (
    <Card className={cn('p-4', getColor())}>
      <div className="flex items-start gap-3">
        <AlertTriangle className={cn('w-5 h-5 flex-shrink-0 mt-0.5', getIconColor())} />
        <div className="flex-1">
          <h4 className="font-semibold mb-1">{title}</h4>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
    </Card>
  );
}
