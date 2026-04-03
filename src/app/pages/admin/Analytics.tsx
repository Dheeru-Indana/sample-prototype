import { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { supabase } from '../../lib/supabaseClient';
import { Users, Shield, Wallet, Zap, Activity, ShieldAlert, RefreshCw } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';

export default function Analytics() {
  const [loading, setLoading] = useState(true);

  const [payouts, setPayouts] = useState<any[]>([]);
  const [policies, setPolicies] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [claims, setClaims] = useState<any[]>([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [payoutsRes, policiesRes, eventsRes, profilesRes, claimsRes] = await Promise.all([
        supabase.from('payouts').select('*, profiles(full_name, city)').order('created_at', { ascending: false }),
        supabase.from('policies').select('*'),
        supabase.from('disruption_events').select('*'),
        supabase.from('profiles').select('*'),
        supabase.from('claims').select('*'),
      ]);

      if (payoutsRes.error) console.error('payouts fetch error:', payoutsRes.error);
      if (policiesRes.error) console.error('policies fetch error:', policiesRes.error);
      if (eventsRes.error) console.error('events fetch error:', eventsRes.error);
      if (profilesRes.error) console.error('profiles fetch error:', profilesRes.error);
      if (claimsRes.error) console.error('claims fetch error:', claimsRes.error);

      setPayouts(payoutsRes.data || []);
      setPolicies(policiesRes.data || []);
      setEvents(eventsRes.data || []);
      setProfiles(profilesRes.data || []);
      setClaims(claimsRes.data || []);
    } catch (err) {
      console.error('Fatal fetch error: ', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Format Helper
  const formatCurrency = (val: number) => {
    return '₹' + val.toLocaleString('en-IN');
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  // Section 1: Metrics
  const totalWorkers = profiles.filter(p => p.role === 'user').length;
  const activePoliciesCount = policies.filter(p => p.status === 'ACTIVE' || p.status === 'active').length;
  const totalPayoutsSum = payouts.filter(p => p.status === 'credited').reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const totalDisruptions = events.length;
  const pipelineCount = claims.length > 0 ? claims.length : events.filter(e => e.status === 'active').length;
  const fraudQueueCount = payouts.filter(p => p.fraud_status === 'flagged' || p.fraud_score > 70).length + claims.filter(c => c.fraud_status === 'flagged' || c.fraud_score > 70).length;

  // Section 2: Payout Trend Chart
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const payoutSeries = payouts
    .filter(p => p.status === 'credited' && new Date(p.created_at) >= thirtyDaysAgo)
    .reduce((acc: any, curr: any) => {
      const dateKey = curr.created_at.split('T')[0];
      if (!acc[dateKey]) acc[dateKey] = { date: dateKey, amount: 0 };
      acc[dateKey].amount += Number(curr.amount) || 0;
      return acc;
    }, {});
  const chartData = Object.values(payoutSeries).sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Section 3: Policy Distribution Chart
  const policyDist = policies
    .filter(p => p.status === 'ACTIVE' || p.status === 'active')
    .reduce((acc: any, curr: any) => {
      const name = curr.plan_name || 'Unknown';
      if (!acc[name]) acc[name] = { name, count: 0 };
      acc[name].count += 1;
      return acc;
    }, {});
  const pieData = Object.values(policyDist);
  const pieColors: Record<string, string> = {
    'Shield Lite': '#3B82F6',
    'Shield Plus': '#6366F1',
    'Shield Max': '#8B5CF6',
  };

  // Section 4: Trigger Type Chart
  const triggerDist = events.reduce((acc: any, curr: any) => {
    const type = curr.trigger_type || 'Unknown';
    if (!acc[type]) acc[type] = { type, count: 0 };
    acc[type].count += 1;
    return acc;
  }, {});
  const triggerData = Object.values(triggerDist);

  // Section 5: City Tier Chart
  const tierDist = profiles
    .filter(p => p.role === 'user')
    .reduce((acc: any, curr: any) => {
      const tier = curr.city_tier || 'Unknown';
      if (!acc[tier]) acc[tier] = { tier, count: 0 };
      acc[tier].count += 1;
      return acc;
    }, {});
  const tierData = Object.values(tierDist);

  // Section 7: KPIs
  const creditedPayouts = payouts.filter(p => p.status === 'credited');
  const avgSettlementTime = creditedPayouts.length > 0 
    ? Math.round(creditedPayouts.reduce((sum, p) => sum + (Number(p.settlement_duration_minutes) || 0), 0) / creditedPayouts.length) 
    : null;
  
  const successRate = payouts.length > 0 ? Math.round((creditedPayouts.length / payouts.length) * 100) : null;
  const avgDcs = events.length > 0 ? (events.reduce((sum, e) => sum + (Number(e.dcs_score) || 0), 0) / events.length).toFixed(1) : null;
  
  let mostFreqTrigger = 'N/A';
  if (triggerData.length > 0) {
    mostFreqTrigger = triggerData.reduce((prev: any, current: any) => (prev.count > current.count) ? prev : current).type;
  }

  const cityDist = profiles.filter(p => p.role === 'user').reduce((acc: any, curr: any) => {
    const city = curr.city || 'Unknown';
    if (!acc[city]) acc[city] = { city, count: 0 };
    acc[city].count += 1;
    return acc;
  }, {});
  let topCity = 'N/A';
  if (Object.values(cityDist).length > 0) {
    topCity = Object.values(cityDist).reduce((prev: any, current: any) => (prev.count > current.count) ? prev : current).city;
  }

  const users = profiles.filter(p => p.role === 'user');
  const avgShield = users.length > 0 ? (users.reduce((sum, u) => sum + (Number(u.shield_score) || 0), 0) / users.length).toFixed(1) : null;

  return (
    <AdminLayout>
      <div className="p-8 bg-slate-100 min-h-screen font-sans">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Analytics & Insights</h1>
            <p className="text-slate-500 text-sm mt-1">Real-time operational overview of GigKavacham</p>
          </div>
          <button 
            onClick={fetchData} 
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Section 1: Top Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          <MetricCard loading={loading} title="Total Workers Registered" value={totalWorkers} icon={<Users className="w-5 h-5 text-indigo-500"/>} accent="border-l-indigo-500" />
          <MetricCard loading={loading} title="Active Policies" value={activePoliciesCount} icon={<Shield className="w-5 h-5 text-green-500"/>} accent="border-l-green-500" />
          <MetricCard loading={loading} title="Total Payouts Released (₹)" value={totalPayoutsSum > 0 ? formatCurrency(totalPayoutsSum) : 0} icon={<Wallet className="w-5 h-5 text-emerald-500"/>} accent="border-l-emerald-500" />
          <MetricCard loading={loading} title="Total Disruption Events" value={totalDisruptions} icon={<Zap className="w-5 h-5 text-amber-500"/>} accent="border-l-amber-500" />
          <MetricCard loading={loading} title="Claims in Pipeline" value={pipelineCount} icon={<Activity className="w-5 h-5 text-blue-500"/>} accent="border-l-blue-500" />
          <MetricCard loading={loading} title="Fraud Queue Count" value={fraudQueueCount} icon={<ShieldAlert className="w-5 h-5 text-red-500"/>} accent="border-l-red-500" note={fraudQueueCount === 0 ? 'Fraud engine not yet active' : undefined} />
        </div>

        {/* Section 2 & 3: Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          
          <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
            <h3 className="text-sm font-semibold text-slate-800 mb-6">Payout Trend — Last 30 Days</h3>
            {loading ? <Skeleton height="h-64" /> : chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{fontSize: 12, fill: '#64748B'}} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={30} />
                  <YAxis tickFormatter={(val) => `₹${(val)}`} tick={{fontSize: 12, fill: '#64748B'}} tickLine={false} axisLine={false} />
                  <Tooltip 
                    formatter={(val: number) => [formatCurrency(val), "Amount"]} 
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
                  />
                  <Line type="monotone" dataKey="amount" stroke="#6366F1" strokeWidth={3} dot={{ fill: '#6366F1', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No payout data yet. Payouts will appear here once disruption events are processed." />
            )}
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-sm font-semibold text-slate-800 mb-6">Active Policy Distribution</h3>
            {loading ? <Skeleton height="h-64" /> : pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={pieData} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5}>
                    {pieData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={pieColors[entry.name] || '#94A3B8'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No active policies yet." />
            )}
            {!loading && pieData.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-4 justify-center">
                {pieData.map((entry: any) => (
                  <div key={entry.name} className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: pieColors[entry.name] || '#94A3B8' }} />
                    {entry.name} ({entry.count})
                  </div>
                ))}
              </div>
            )}
          </div>
          
        </div>

        {/* Section 4 & 5: Bar Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-sm font-semibold text-slate-800 mb-6">Disruption Events by Trigger Type</h3>
            {loading ? <Skeleton height="h-64" /> : triggerData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={triggerData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="type" tick={{fontSize: 12, fill: '#64748B'}} tickLine={false} axisLine={false} />
                  <YAxis tick={{fontSize: 12, fill: '#64748B'}} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{fill: '#F1F5F9'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                  <Bar dataKey="count" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No disruption events simulated yet." />
            )}
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-sm font-semibold text-slate-800 mb-6">Workers by City Tier</h3>
            {loading ? <Skeleton height="h-64" /> : tierData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={tierData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="tier" tick={{fontSize: 12, fill: '#64748B'}} tickLine={false} axisLine={false} />
                  <YAxis tick={{fontSize: 12, fill: '#64748B'}} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{fill: '#F1F5F9'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {tierData.map((entry: any, index: number) => {
                      const colors: Record<string, string> = { 'Tier 1': '#6366F1', 'Tier 2': '#3B82F6', 'Tier 3': '#10B981' };
                      return <Cell key={`cell-${index}`} fill={colors[entry.tier] || '#F59E0B'} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No workers registered yet." />
            )}
          </div>
        </div>

        {/* Section 6 & 7: Last Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-md overflow-hidden flex flex-col">
            <div className="p-6 pb-4 border-b border-slate-100">
               <h3 className="text-sm font-semibold text-slate-800">Recent Payouts</h3>
            </div>
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-semibold">
                  <tr>
                    <th className="px-6 py-4">Worker Name</th>
                    <th className="px-6 py-4">City</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Reason</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Settlement Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td colSpan={7} className="p-6"><Skeleton height="h-48" /></td></tr>
                  ) : payouts.length > 0 ? (
                    payouts.slice(0, 10).map((row: any, i: number) => (
                      <tr key={i} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 text-slate-800 font-medium">{row.profiles?.full_name || 'Anonymous'}</td>
                        <td className="px-6 py-4 text-slate-600">{row.profiles?.city || 'N/A'}</td>
                        <td className="px-6 py-4 text-slate-800 font-mono font-semibold">{formatCurrency(Number(row.amount))}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${row.status === 'credited' ? 'bg-green-100 text-green-700' : row.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600'}`}>
                             {row.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-600">{row.trigger_reason || 'Disruption Event'}</td>
                        <td className="px-6 py-4 text-slate-500">{formatDate(row.created_at)}</td>
                        <td className="px-6 py-4 text-slate-500">{row.settlement_duration_minutes ? `${row.settlement_duration_minutes} min` : '-'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-500 font-medium">
                        No payouts recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col gap-4">
             <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">Key Performance Indicators</h3>
                <div className="grid grid-cols-2 gap-4">
                   <KpiCard loading={loading} label="Avg Settlement" value={avgSettlementTime !== null ? `${avgSettlementTime} mins` : 'N/A'} />
                   <KpiCard loading={loading} label="Success Rate" value={successRate !== null ? `${successRate}%` : 'N/A'} />
                   <KpiCard loading={loading} label="Avg DCS (Trigger)" value={avgDcs !== null ? avgDcs : 'N/A'} />
                   <KpiCard loading={loading} label="Top Trigger" value={mostFreqTrigger} />
                   <KpiCard loading={loading} label="Top City" value={topCity} />
                   <KpiCard loading={loading} label="Avg Shield Score" value={avgShield !== null ? avgShield : 'N/A'} />
                </div>
             </div>
          </div>
          
        </div>

      </div>
    </AdminLayout>
  );
}

function MetricCard({ title, value, icon, accent, loading, note }: { title: string, value: any, icon: any, accent: string, loading: boolean, note?: string }) {
  return (
    <div className={`bg-white rounded-xl shadow-md p-6 border-l-4 ${accent}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
          {loading ? (
            <div className="animate-pulse bg-slate-200 rounded h-10 w-24 mt-2" />
          ) : (
            <>
              <p className="text-3xl font-bold text-slate-800 font-mono tracking-tight">{value}</p>
              {note && <p className="text-xs text-slate-400 mt-1">{note}</p>}
            </>
          )}
        </div>
        <div className="p-3 rounded-lg bg-slate-50">
          {icon}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, loading }: { label: string, value: string, loading: boolean }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4">
      <p className="text-slate-500 text-xs font-medium mb-2">{label}</p>
      {loading ? (
        <div className="animate-pulse bg-slate-200 rounded h-7 w-16" />
      ) : (
        <p className="font-mono text-xl font-bold text-slate-800">{value}</p>
      )}
    </div>
  );
}

function Skeleton({ height }: { height: string }) {
  return <div className={`animate-pulse bg-slate-200 rounded-xl w-full ${height}`} />;
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center h-full min-h-[250px] border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
      <p className="text-sm text-slate-500 font-medium text-center px-4">{message}</p>
    </div>
  );
}

