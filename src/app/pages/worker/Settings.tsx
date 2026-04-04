import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, User, Briefcase, CreditCard, Activity, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabaseClient';

export default function Settings() {
  const navigate = useNavigate();
  // We alias userData as profile and setUserData as setProfile to match explicit schema mapping requests
  const { userData: profile, user, setUserData: setProfile } = useApp();
  
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    platformType: '',
    city: '',
    pincode: '',
    zone: '',
    weeklyEarnings: '',
    upiId: '',
    dateOfBirth: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
  });

  // THIS IS THE CRITICAL FIX
  // useEffect must have [profile] as dependency
  // so it runs every time profile loads or updates
  useEffect(() => {
    if (!profile) return;

    console.log('[Settings] Pre-filling from profile:', profile);

    setFormData({
      fullName: profile.full_name || '',
      email: profile.email || '',
      phone: profile.phone_number || profile.phone || '', // Check both variations
      platformType: profile.platform_type || '',
      city: profile.city || '',
      pincode: profile.pincode || '',
      zone: profile.area || profile.zone || '', // Account for existing mapped 'area' names
      weeklyEarnings: profile.weekly_earnings?.toString() || '',
      upiId: profile.upi_id || '',
      dateOfBirth: profile.date_of_birth || profile.dob || '', // Ensure dob vs date_of_birth fallback
      emergencyContactName: profile.emergency_contact_name || '',
      emergencyContactPhone: profile.emergency_contact_phone || profile.emergency_contact || '',
    });
  }, [profile]);
  // ↑ dependency is [profile] — reruns when profile loads

  // Save handler
  const handleSave = async () => {
    if (!user?.id) return;
    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');

    const updatePayload: Record<string, any> = {
      full_name: formData.fullName,
      phone_number: formData.phone, // Aligning to backend structure
      platform_type: formData.platformType,
      city: formData.city,
      pincode: formData.pincode,
      area: formData.zone, // Aligning to backend structure
      weekly_earnings: Number(formData.weeklyEarnings) || 0,
      upi_id: formData.upiId,
      emergency_contact_name: formData.emergencyContactName,
      emergency_contact_phone: formData.emergencyContactPhone,
    };

    // Only add DOB if filled
    if (formData.dateOfBirth) {
      updatePayload.date_of_birth = formData.dateOfBirth;
    }

    // Recompute city tier if pincode changed
    if (formData.pincode !== profile?.pincode) {
      const first = formData.pincode?.charAt(0) || '';
      updatePayload.city_tier =
        ['1','4','5','6'].includes(first) ? 'Tier 1' :
        ['2','3'].includes(first) ? 'Tier 2' :
        first === '7' ? 'Tier 3' : 'Tier 4 / Rural';
    }

    console.log('[Settings] Saving:', updatePayload);

    const { data, error } = await supabase
      .from('profiles')
      .update(updatePayload)
      .eq('id', user.id)
      .select()
      .maybeSingle(); // Changed to maybeSingle to handle errors properly

    if (error) {
      console.error('[Settings] Save failed:', error);
      setErrorMsg('Save failed: ' + error.message);
    } else if (data) {
      console.log('[Settings] Saved successfully:', data);
      setProfile(data);
      setSuccessMsg('Profile updated successfully');
      setEditMode(false);
    } else {
        // Edge fallback
        setErrorMsg('Save succeeded but failed to return updated attributes. Please refresh.');
    }

    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-safe font-sans selection:bg-indigo-500/20">
      
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-200 px-4 py-4 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-slate-100 transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-700" />
        </button>
        <h1 className="text-xl font-bold tracking-tight text-slate-800">Settings & Profile</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">

        {/* Global Notifications Layout Box */}
        {successMsg && (
          <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-4 py-3 mt-4 flex items-center font-medium">
            <span className="mr-2">✓</span> {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mt-4 flex items-center font-medium">
            <span className="mr-2">✗</span> {errorMsg}
          </div>
        )}

        {/* Start Editing Top Actions Block */}
        <div className="flex justify-end">
            {!editMode ? (
              <button onClick={() => setEditMode(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm">
                Edit Profile
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setEditMode(false);
                    setErrorMsg('');
                    // Reset form to profile values
                    if (profile) {
                      setFormData({
                        fullName: profile.full_name || '',
                        email: profile.email || '',
                        phone: profile.phone_number || profile.phone || '',
                        platformType: profile.platform_type || '',
                        city: profile.city || '',
                        pincode: profile.pincode || '',
                        zone: profile.area || profile.zone || '',
                        weeklyEarnings: profile.weekly_earnings?.toString() || '',
                        upiId: profile.upi_id || '',
                        dateOfBirth: profile.date_of_birth || profile.dob || '',
                        emergencyContactName: profile.emergency_contact_name || '',
                        emergencyContactPhone: profile.emergency_contact_phone || profile.emergency_contact || '',
                      });
                    }
                  }}
                  className="bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-sm font-medium px-5 py-2.5 rounded-xl transition-colors">
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors flex items-center gap-2 shadow-sm">
                  {saving ? (
                    <>
                      <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                      Saving...
                    </>
                  ) : 'Save Changes'}
                </button>
              </div>
            )}
        </div>

        {/* Section 5 — Read Only Reference Top */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
           <div className="flex items-center gap-2 text-indigo-600 mb-2 border-b border-slate-100 pb-3">
            <Activity className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-800">App Context Profile</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-1">City Tier</label>
                <div className="font-bold text-slate-800 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                    {profile?.city_tier || 'Not classified'}
                </div>
             </div>
             <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-1">Shield Score</label>
                <div className="font-bold text-slate-800 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    {profile?.shield_score || 75}
                </div>
             </div>
          </div>
        </div>

        {/* Section 1 — Personal Info */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-indigo-600 mb-2 border-b border-slate-100 pb-3">
            <User className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-800">Personal Info</h2>
          </div>
          <div className="space-y-4">
             <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5 block">Full Name</label>
                <input
                    value={formData.fullName}
                    onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                    disabled={!editMode}
                    className={`w-full border rounded-xl px-4 py-3 text-sm font-medium outline-none transition-all ${!editMode ? 'bg-slate-50 cursor-not-allowed text-slate-500 border-slate-200' : 'bg-white text-slate-800 border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'}`} 
                />
             </div>
             <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5 block">Email</label>
                <input
                    value={formData.email}
                    disabled={true}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium outline-none bg-slate-50 cursor-not-allowed text-slate-400"
                />
             </div>
             <div className="grid grid-cols-2 gap-3">
                 <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5 block">Phone</label>
                    <input
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        disabled={!editMode}
                        className={`w-full border rounded-xl px-4 py-3 text-sm font-medium outline-none transition-all ${!editMode ? 'bg-slate-50 cursor-not-allowed text-slate-500 border-slate-200' : 'bg-white text-slate-800 border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'}`} 
                    />
                 </div>
                 <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5 block">Date of Birth</label>
                    <input
                        type="date"
                        value={formData.dateOfBirth}
                        onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                        disabled={!editMode}
                        className={`w-full border rounded-xl px-4 py-3 text-sm font-medium outline-none transition-all ${!editMode ? 'bg-slate-50 cursor-not-allowed text-slate-500 border-slate-200' : 'bg-white text-slate-800 border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'}`} 
                    />
                 </div>
             </div>
          </div>
        </div>

        {/* Section 2 — Work Profile */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-indigo-600 mb-2 border-b border-slate-100 pb-3">
            <Briefcase className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-800">Work Profile</h2>
          </div>
          <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                   <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5 block">Platform</label>
                    <select
                        value={formData.platformType}
                        onChange={(e) => setFormData(prev => ({ ...prev, platformType: e.target.value }))}
                        disabled={!editMode}
                        className={`w-full border rounded-xl px-4 py-3 text-sm font-medium outline-none transition-all ${!editMode ? 'bg-slate-50 cursor-not-allowed text-slate-500 border-slate-200' : 'bg-white text-slate-800 border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'}`}>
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
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5 block">Weekly Earnings</label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">₹</span>
                        <input
                            value={formData.weeklyEarnings}
                            onChange={(e) => setFormData(prev => ({ ...prev, weeklyEarnings: e.target.value }))}
                            disabled={!editMode}
                            type="number"
                            className={`w-full border rounded-xl pl-8 pr-4 py-3 text-sm font-medium outline-none transition-all ${!editMode ? 'bg-slate-50 cursor-not-allowed text-slate-500 border-slate-200' : 'bg-white text-slate-800 border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'}`} 
                        />
                    </div>
                   </div>
              </div>

               <div className="grid grid-cols-2 gap-3">
                   <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5 block">City</label>
                    <input
                        value={formData.city}
                        onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                        disabled={!editMode}
                        className={`w-full border rounded-xl px-4 py-3 text-sm font-medium outline-none transition-all ${!editMode ? 'bg-slate-50 cursor-not-allowed text-slate-500 border-slate-200' : 'bg-white text-slate-800 border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'}`} 
                    />
                   </div>
                   <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5 block">Pincode</label>
                    <input
                        value={formData.pincode}
                        onChange={(e) => setFormData(prev => ({ ...prev, pincode: e.target.value }))}
                        disabled={!editMode}
                        className={`w-full border rounded-xl px-4 py-3 text-sm font-medium outline-none transition-all ${!editMode ? 'bg-slate-50 cursor-not-allowed text-slate-500 border-slate-200' : 'bg-white text-slate-800 border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'}`} 
                    />
                   </div>
               </div>
               <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5 block">Zone/Area</label>
                  <input
                      value={formData.zone}
                      onChange={(e) => setFormData(prev => ({ ...prev, zone: e.target.value }))}
                      disabled={!editMode}
                      className={`w-full border rounded-xl px-4 py-3 text-sm font-medium outline-none transition-all ${!editMode ? 'bg-slate-50 cursor-not-allowed text-slate-500 border-slate-200' : 'bg-white text-slate-800 border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'}`} 
                  />
               </div>
          </div>
        </div>

        {/* Section 3 — Financial */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-indigo-600 mb-2 border-b border-slate-100 pb-3">
            <CreditCard className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-800">Financial Settings</h2>
          </div>
          <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5 block">UPI ID</label>
              <input
                  value={formData.upiId}
                  onChange={(e) => setFormData(prev => ({ ...prev, upiId: e.target.value }))}
                  disabled={!editMode}
                  className={`w-full border rounded-xl px-4 py-3 text-sm font-medium outline-none transition-all ${!editMode ? 'bg-slate-50 cursor-not-allowed text-slate-500 border-slate-200' : 'bg-white text-slate-800 border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'}`} 
              />
              <p className="text-[11px] text-slate-500 mt-2 ml-1">Payouts are sent to this ID automatically when triggers occur.</p>
          </div>
        </div>

        {/* Section 4 — Emergency */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-indigo-600 mb-2 border-b border-slate-100 pb-3">
            <Activity className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-800">Emergency Context</h2>
          </div>
          <div className="space-y-4">
              <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5 block">Contact Name</label>
                  <input
                      value={formData.emergencyContactName}
                      onChange={(e) => setFormData(prev => ({ ...prev, emergencyContactName: e.target.value }))}
                      disabled={!editMode}
                      className={`w-full border rounded-xl px-4 py-3 text-sm font-medium outline-none transition-all ${!editMode ? 'bg-slate-50 cursor-not-allowed text-slate-500 border-slate-200' : 'bg-white text-slate-800 border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'}`} 
                  />
              </div>
              <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5 block">Contact Phone Number</label>
                  <input
                      value={formData.emergencyContactPhone}
                      onChange={(e) => setFormData(prev => ({ ...prev, emergencyContactPhone: e.target.value }))}
                      disabled={!editMode}
                      className={`w-full border rounded-xl px-4 py-3 text-sm font-medium outline-none transition-all ${!editMode ? 'bg-slate-50 cursor-not-allowed text-slate-500 border-slate-200' : 'bg-white text-slate-800 border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'}`} 
                  />
              </div>
          </div>
        </div>

      </div>
    </div>
  );
}
