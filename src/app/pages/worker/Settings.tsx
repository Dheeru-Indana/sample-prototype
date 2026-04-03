import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Save, User, Briefcase, CreditCard } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabaseClient';
import { toast } from 'sonner';

export default function Settings() {
  const navigate = useNavigate();
  const { user, userData, setUserData } = useApp();
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    email: '',
    dob: '',
    emergency_contact: '',
    platform_type: '',
    city: '',
    zone: '',
    weekly_earnings: '',
    upi_id: '',
  });

  useEffect(() => {
    if (userData) {
      setFormData({
        full_name: userData.full_name || '',
        phone: userData.phone || '',
        email: user?.email || '',
        dob: userData.dob || '',
        emergency_contact: userData.emergency_contact || '',
        platform_type: userData.platform_type || '',
        city: userData.city || '',
        zone: userData.zone || '',
        weekly_earnings: userData.weekly_earnings?.toString() || '',
        upi_id: userData.upi_id || '',
      });
    }
  }, [userData, user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    
    // Explicit mappings ensuring correct numbers casting mapping cleanly over DB structures
    const updatePayload = {
      full_name: formData.full_name,
      phone: formData.phone,
      dob: formData.dob,
      emergency_contact: formData.emergency_contact,
      platform_type: formData.platform_type,
      city: formData.city,
      zone: formData.zone,
      weekly_earnings: parseFloat(formData.weekly_earnings) || 0,
      upi_id: formData.upi_id,
    };

    const { data, error } = await supabase
      .from('profiles')
      .update(updatePayload)
      .eq('id', user.id)
      .select()
      .single();

    if (!error && data) {
      setUserData(data);
      toast.success('Profile updated successfully', {
        description: 'Your settings have been saved to the secure network.'
      });
    } else {
      toast.error('Failed to update profile', {
        description: error?.message || 'An unexpected error occurred.'
      });
    }
    
    setIsSaving(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col pb-safe">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full hover:bg-muted">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </Button>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Settings</h1>
        </div>
        <Button onClick={handleSave} disabled={isSaving} size="sm" className="rounded-full gap-2 px-4 shadow-sm">
          {isSaving ? <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save</span>
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        
        {/* Section 1: Personal Info */}
        <Card className="p-5 border-border rounded-2xl bg-card shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-primary border-b border-border pb-3 mb-4">
            <User className="w-5 h-5" />
            <h2 className="text-base font-semibold">Personal Information</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Full Name</label>
              <input name="full_name" value={formData.full_name} onChange={handleChange} className="w-full bg-background border border-input rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-muted-foreground/50" placeholder="Enter full name" />
            </div>
            <div className="grid grid-cols-2 gap-3">
               <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Phone Number</label>
                  <input name="phone" value={formData.phone} onChange={handleChange} className="w-full bg-background border border-input rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="+91..." />
               </div>
               <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Date of Birth</label>
                  <input name="dob" type="date" value={formData.dob} onChange={handleChange} className="w-full bg-background border border-input rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-1 focus:ring-primary outline-none transition-all" />
               </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Emergency Contact</label>
              <input name="emergency_contact" value={formData.emergency_contact} onChange={handleChange} className="w-full bg-background border border-input rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="Emergency Phone" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider mb-1.5 block">Email Address</label>
              <input name="email" value={formData.email} disabled className="w-full bg-muted/50 border border-input rounded-xl px-4 py-2.5 text-sm font-medium text-muted-foreground outline-none cursor-not-allowed" />
            </div>
          </div>
        </Card>

        {/* Section 2: Work Details */}
        <Card className="p-5 border-border rounded-2xl bg-card shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-primary border-b border-border pb-3 mb-4">
            <Briefcase className="w-5 h-5" />
            <h2 className="text-base font-semibold">Work Details</h2>
          </div>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
               <div>
                 <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Platform</label>
                 <select name="platform_type" value={formData.platform_type} onChange={handleChange} className="w-full bg-background border border-input rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-1 focus:ring-primary outline-none transition-all">
                    <option value="">Select Platform</option>
                    <option value="Swiggy">Swiggy</option>
                    <option value="Zomato">Zomato</option>
                    <option value="Zepto">Zepto</option>
                    <option value="Blinkit">Blinkit</option>
                    <option value="Uber">Uber</option>
                    <option value="Ola">Ola</option>
                 </select>
               </div>
               <div>
                 <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Weekly Earn</label>
                 <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                    <input name="weekly_earnings" type="number" value={formData.weekly_earnings} onChange={handleChange} className="w-full bg-background border border-input rounded-xl pl-8 pr-4 py-2.5 text-sm font-medium focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="5000" />
                 </div>
               </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
               <div>
                 <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">City</label>
                 <input name="city" value={formData.city} onChange={handleChange} className="w-full bg-background border border-input rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="E.g. Bangalore" />
               </div>
               <div>
                 <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Active Zone</label>
                 <input name="zone" value={formData.zone} onChange={handleChange} className="w-full bg-background border border-input rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="E.g. BLR-NOR-1" />
               </div>
            </div>
          </div>
        </Card>

        {/* Section 3: Payout Settings */}
        <Card className="p-5 border-border rounded-2xl bg-card shadow-sm space-y-4 mb-8">
          <div className="flex items-center gap-2 text-primary border-b border-border pb-3 mb-4">
            <CreditCard className="w-5 h-5" />
            <h2 className="text-base font-semibold">Payout Settings</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">UPI ID</label>
              <input name="upi_id" value={formData.upi_id} onChange={handleChange} className="w-full bg-background border border-input rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-muted-foreground/50" placeholder="phone@upi" />
              <p className="text-[10px] font-medium text-muted-foreground mt-2">Payouts are sent to this ID automatically when triggers occur.</p>
            </div>
          </div>
        </Card>

      </div>
    </div>
  );
}
