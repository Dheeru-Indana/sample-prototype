import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Shield, ArrowRight, Lock, ArrowLeft } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { toast } from 'sonner';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        toast.error("Failed to authenticate", { description: error.message });
        setLoading(false);
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single();

      if (profile?.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        await supabase.auth.signOut();
        toast.error("Error", { description: "Access denied. Admin credentials required." });
      }
    } catch (err: any) {
      toast.error("Error", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4 selection:bg-indigo-500/30 font-sans relative">
      
      {/* Back Button */}
      <div className="absolute top-0 left-0 pt-6 pl-6">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </button>
      </div>

      <div className="max-w-md w-full bg-[#1E293B] border border-slate-800 p-8 rounded-3xl shadow-2xl">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center border border-indigo-500/20">
            <Shield className="w-8 h-8 text-indigo-400" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-center text-slate-100 mb-2 tracking-tight">Admin Gateway</h1>
        <p className="text-sm text-center text-slate-400 mb-8 font-medium">Restricted access portal</p>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full bg-[#0F172A] border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-600 font-medium" placeholder="admin@gigkavacham.com" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full bg-[#0F172A] border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-600 font-medium" placeholder="••••••••" />
          </div>
          
          <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-3.5 px-4 font-bold tracking-wide transition-colors flex items-center justify-center gap-2 mt-6">
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Authenticate</span> <ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>

        <div className="mt-6 bg-slate-800 border border-slate-600 rounded-lg p-3 text-slate-400 text-sm">
          <p className="font-bold mb-1 text-slate-300">Admin Access</p>
          <p>Email: admin@gigkavacham.com</p>
          <p>Password: gigadmin@2025</p>
          <p className="mt-1 opacity-75">(For demo and evaluation purposes only)</p>
        </div>
        
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-500 font-medium">
          <Lock className="w-3 h-3" />
          <span>Secured by Supabase Auth</span>
        </div>
      </div>
    </div>
  );
}
