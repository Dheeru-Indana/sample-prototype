import { Card } from '../../components/ui/card';
import { AdminLayout } from '../../components/AdminLayout';
import { TrendingUp, AlertTriangle, Calendar, Activity, Zap } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { PREDICTIVE_DATA } from '../../lib/mock-data';
import { motion } from 'motion/react';
import { cn } from '../../components/ui/utils';

export default function AdminAnalytics() {
  const highRiskDays = PREDICTIVE_DATA.filter((d) => d.riskLevel === 'high').length;
  const totalExpectedClaims = PREDICTIVE_DATA.reduce((sum, d) => sum + d.expectedClaims, 0);
  const totalExpectedPayout = PREDICTIVE_DATA.reduce((sum, d) => sum + d.expectedPayout, 0);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 10 },
    show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <AdminLayout>
      <div className="p-8 space-y-8 relative">
        {/* Ambient Glows */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px] pointer-events-none -z-10" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[150px] pointer-events-none -z-10" />

        {/* Header */}
        <div className="flex items-center gap-4 border-b border-white/5 pb-6">
           <div className="w-14 h-14 bg-card rounded-2xl border border-white/5 flex items-center justify-center shadow-[0_0_30px_-5px_rgba(34,197,94,0.3)] backdrop-blur-sm">
              <Activity className="w-7 h-7 text-primary" />
           </div>
           <div>
             <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-sm">Predictive Intelligence</h1>
             <div className="flex items-center gap-2 text-muted-foreground mt-1 text-sm font-medium">
               <Zap className="w-4 h-4 text-accent" />
               <span>Kavach-AI Forecasting Engine Active</span>
             </div>
           </div>
        </div>

        {/* Stats */}
        <motion.div 
          variants={containerVariants as any}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <motion.div variants={itemVariants as any}>
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-white/10 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-center justify-between relative z-10">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground tracking-wider uppercase mb-2">Claim Projection (5D)</p>
                  <p className="text-4xl font-bold tracking-tight text-white">{totalExpectedClaims}</p>
                </div>
                <div className="w-14 h-14 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center shadow-inner">
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants as any}>
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-white/10 relative overflow-hidden group shadow-[0_0_30px_-15px_rgba(234,179,8,0.2)]">
              <div className="absolute inset-0 bg-gradient-to-br from-warning/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-center justify-between relative z-10">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground tracking-wider uppercase mb-2">Capital Reserve Required</p>
                  <p className="text-4xl font-bold tracking-tight text-warning">
                    ₹{(totalExpectedPayout / 100000).toFixed(1)}L
                  </p>
                </div>
                <div className="w-14 h-14 bg-warning/10 border border-warning/20 rounded-2xl flex items-center justify-center shadow-inner">
                  <TrendingUp className="w-6 h-6 text-warning" />
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants as any}>
            <Card className="p-6 bg-card/60 backdrop-blur-xl border-white/10 relative overflow-hidden group shadow-[0_0_30px_-15px_rgba(239,68,68,0.2)]">
              <div className="absolute inset-0 bg-gradient-to-br from-destructive/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-center justify-between relative z-10">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground tracking-wider uppercase mb-2">High Volatility Days</p>
                  <p className="text-4xl font-bold tracking-tight text-destructive">{highRiskDays}</p>
                </div>
                <div className="w-14 h-14 bg-destructive/10 border border-destructive/20 rounded-2xl flex items-center justify-center shadow-inner">
                  <AlertTriangle className="w-6 h-6 text-destructive" />
                </div>
              </div>
            </Card>
          </motion.div>
        </motion.div>

        {/* Forecast Chart */}
        <motion.div
           initial={{ opacity: 0, y: 15 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.3 }}
        >
          <Card className="p-6 bg-card/40 backdrop-blur-xl border-white/10 relative overflow-hidden rounded-[1.5rem] shadow-2xl">
            <div className="flex items-center gap-3 mb-8">
               <div className="w-2 h-8 bg-primary rounded-full" />
               <h3 className="text-xl font-bold tracking-tight text-white">5-Day Volume Vector</h3>
            </div>
            
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={PREDICTIVE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorClaims" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="rgba(255,255,255,0.4)" 
                  tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 13, fontWeight: 500 }} 
                  axisLine={false} 
                  tickLine={false} 
                  dy={10}
                />
                <YAxis 
                  stroke="rgba(255,255,255,0.4)" 
                  tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 13, fontWeight: 500 }} 
                  axisLine={false} 
                  tickLine={false} 
                />
                <Tooltip
                  cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2 }}
                  contentStyle={{
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)',
                    color: '#fff',
                    fontWeight: 600,
                  }}
                  itemStyle={{ color: 'hsl(var(--primary))', fontWeight: 700 }}
                />
                <Area
                  type="monotone"
                  dataKey="expectedClaims"
                  stroke="hsl(var(--primary))"
                  strokeWidth={4}
                  fill="url(#colorClaims)"
                  activeDot={{ r: 8, strokeWidth: 0, fill: 'hsl(var(--primary))', style: { filter: 'drop-shadow(0 0 10px hsl(var(--primary)))' } }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Payout Forecast */}
        <motion.div
           initial={{ opacity: 0, y: 15 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.4 }}
        >
          <Card className="p-6 bg-card/40 backdrop-blur-xl border-white/10 relative overflow-hidden rounded-[1.5rem] shadow-2xl">
            <div className="flex items-center gap-3 mb-8">
               <div className="w-2 h-8 bg-accent rounded-full" />
               <h3 className="text-xl font-bold tracking-tight text-white">Capital Liquidity Forecast</h3>
            </div>
            
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={PREDICTIVE_DATA} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="rgba(255,255,255,0.4)" 
                  tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 13, fontWeight: 500 }} 
                  axisLine={false} 
                  tickLine={false} 
                  dy={10}
                />
                <YAxis 
                  stroke="rgba(255,255,255,0.4)" 
                  tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 13, fontWeight: 500 }} 
                  axisLine={false} 
                  tickLine={false} 
                  tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2 }}
                  contentStyle={{
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)',
                  }}
                  itemStyle={{ color: 'hsl(var(--accent))', fontWeight: 700 }}
                  formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, 'Expected Payout']}
                />
                <Line
                  type="monotone"
                  dataKey="expectedPayout"
                  stroke="hsl(var(--accent))"
                  strokeWidth={4}
                  dot={{ fill: 'hsl(var(--background))', stroke: 'hsl(var(--accent))', strokeWidth: 3, r: 6 }}
                  activeDot={{ r: 8, strokeWidth: 0, fill: 'hsl(var(--accent))', style: { filter: 'drop-shadow(0 0 10px hsl(var(--accent)))' } }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Daily Breakdown and Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Daily Breakdown */}
          <motion.div
             initial={{ opacity: 0, x: -20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ delay: 0.5 }}
          >
            <Card className="p-6 bg-card/40 backdrop-blur-xl border-white/10 rounded-[1.5rem] h-full">
              <h3 className="text-xl font-bold tracking-tight text-white mb-6">Risk Stratification</h3>
              <div className="space-y-4">
                {PREDICTIVE_DATA.map((day, index) => (
                  <DayForecastCard key={index} day={day} />
                ))}
              </div>
            </Card>
          </motion.div>

          {/* Alerts */}
          <motion.div
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ delay: 0.6 }}
          >
            <Card className="p-6 bg-card/40 backdrop-blur-xl border-white/10 rounded-[1.5rem] h-full">
              <h3 className="text-xl font-bold tracking-tight text-white mb-6">System Threat Vectors</h3>
              <div className="space-y-4">
                <AlertItem
                  title="Flash Flood Warning Triggered"
                  description="IMD reports 90% probability of severe waterlogging in T. Nagar. Estimated DCS spike: 85+"
                  severity="high"
                />
                <AlertItem
                  title="Heatwave Alert: Zone C"
                  description="Sustained temperatures >42°C for next 48h. Elevated health-related parametric triggers active."
                  severity="high"
                />
                <AlertItem
                  title="DCS Volatility Detected"
                  description="Minor anomalies in geospatial ping rates in Zone B. Monitoring for potential GPS spoofing."
                  severity="medium"
                />
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </AdminLayout>
  );
}

function DayForecastCard({ day }: { day: typeof PREDICTIVE_DATA[0] }) {
  const getRiskColor = () => {
    switch (day.riskLevel) {
      case 'low':
        return 'border-accent/10 bg-accent/5 hover:bg-accent/10 hover:border-accent/30';
      case 'medium':
        return 'border-warning/10 bg-warning/5 hover:bg-warning/10 hover:border-warning/30';
      case 'high':
        return 'border-destructive/10 bg-destructive/5 hover:bg-destructive/10 hover:border-destructive/30';
    }
  };

  const getRiskBadgeColor = () => {
    switch (day.riskLevel) {
      case 'low':
        return 'bg-accent/20 text-accent border border-accent/20 px-3 py-1';
      case 'medium':
        return 'bg-warning/20 text-warning border border-warning/20 px-3 py-1';
      case 'high':
        return 'bg-destructive/20 text-destructive border border-destructive/20 px-3 py-1';
    }
  };

  return (
    <Card className={cn('p-4 transition-all duration-300 rounded-2xl', getRiskColor())}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-black/20 rounded-xl border border-white/5 flex items-center justify-center">
             <Calendar className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <h4 className="font-bold text-white tracking-tight text-[15px] mb-0.5">{day.date}</h4>
            <div className="flex items-center gap-3 text-sm text-muted-foreground font-medium">
              <span>{day.expectedClaims} claims</span> 
              <span className="w-1 h-1 bg-white/20 rounded-full" /> 
              <span className="font-mono text-white/80">₹{day.expectedPayout.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
        <div className={cn('rounded-full text-[11px] font-bold uppercase tracking-wider', getRiskBadgeColor())}>
          {day.riskLevel}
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
        return 'bg-destructive/10 border-destructive/20 shadow-[0_4px_20px_-5px_rgba(239,68,68,0.2)]';
      case 'medium':
        return 'bg-warning/10 border-warning/20 shadow-[0_4px_20px_-5px_rgba(234,179,8,0.2)]';
      case 'low':
        return 'bg-accent/10 border-accent/20 shadow-[0_4px_20px_-5px_rgba(34,197,94,0.2)]';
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
    <Card className={cn('p-5 rounded-2xl transition-all hover:scale-[1.01]', getColor())}>
      <div className="flex items-start gap-4">
        <div className={cn("w-10 h-10 rounded-full flex items-center justify-center border bg-black/20 flex-shrink-0", 
           severity === 'high' ? 'border-destructive/30' : 
           severity === 'medium' ? 'border-warning/30' : 'border-accent/30'
        )}>
           <AlertTriangle className={cn('w-5 h-5', getIconColor())} />
        </div>
        <div className="flex-1 mt-0.5">
          <h4 className="font-bold text-white tracking-tight mb-1 text-[15px]">{title}</h4>
          <p className="text-[13px] font-medium leading-relaxed text-white/70">{description}</p>
        </div>
      </div>
    </Card>
  );
}

