import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { ArrowLeft, Mail, ShieldCheck, Lock, LogIn, UserPlus, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { supabase } from '../../lib/supabaseClient';

const withTimeoutObj = async <T,>(promise: PromiseLike<T>, ms: number, errorMsg = "Request Timed Out"): Promise<any> => {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve({ error: { message: errorMsg } }), ms);
    Promise.resolve(promise)
      .then(val => { clearTimeout(timer); resolve(val); })
      .catch(err => { clearTimeout(timer); resolve({ error: err }); });
  });
};

export default function PhoneInput() {
  const navigate = useNavigate();
  const [nameInput, setNameInput] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [isWorking, setIsWorking] = useState(false);

  const validateInput = () => {
    if (!isLoginMode) {
      if (!nameInput || nameInput.trim().length < 2) {
        toast.error('Please enter your full name');
        return false;
      }
    }
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      toast.error('Please enter a valid email address');
      return false;
    }
    if (!password || password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return false;
    }
    return true;
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateInput()) return;

    setIsWorking(true);
    
    try {
      console.log(`[AUTH] Initiating ${isLoginMode ? 'Login' : 'Registration'} sequence for: ${email}`);
      
      if (isLoginMode) {
        const { data, error } = await withTimeoutObj(
           supabase.auth.signInWithPassword({ email, password }),
           12000,
           "Login request timed out due to network latency."
        );
        console.log('[AUTH] Login Response:', { data, error });
        
        if (error) {
           console.error('[AUTH] Login Error:', error);
           toast.error(error.message);
           setIsWorking(false);
           return;
        }
        toast.success("Successfully authenticated");
        navigate('/dashboard');
      } else {
        const { data, error } = await withTimeoutObj(
           supabase.auth.signUp({ 
             email, 
             password,
             options: { data: { full_name: nameInput.trim() } }
           }),
           12000,
           "Registration request timed out due to network latency."
        );
        
        console.log('[AUTH] Signup Action Response:', { data, error });
        if (error) {
          if (error.message?.toLowerCase().includes('already registered') || error.message?.toLowerCase().includes('user already exists')) {
            toast.error("Account already exists. Please login.");
            setIsLoginMode(true);
          } else {
            console.error('[AUTH] Registration Explicit Error:', error);
            toast.error(error.message);
          }
          setIsWorking(false);
          return;
        } else {
          console.log('[AUTH] Registration Success! Executing Profile insertion.');
          
          if (data?.user) {
            const newProfile = {
                id: data.user.id,
                email: data.user.email,
                name: nameInput.trim()
            };
            console.log('[AUTH] Attempting Profile Insert Payload:', newProfile);
            
            const { error: profileError } = await withTimeoutObj(
               supabase.from('profiles').insert(newProfile),
               8000,
               "Profile data transfer timed out remotely."
            );
            
            if (profileError) {
                console.error("[AUTH] Profile Insertion Blocked:", profileError);
                toast.warning("Account created, but profile data synchronization failed. Please update your profile later.");
            } else {
                console.log("[AUTH] Successfully seeded remote Profile DB!");
            }
          }
          
          toast.success("Registration complete! Welcome.");
          navigate('/onboarding/details');
        }
      }
    } catch (err: any) {
      console.error("[AUTH] Fatal Native UI Exception:", err);
      toast.error(err.message || 'Client service temporarily unavailable');
    } finally {
      setIsWorking(false);
    }
  };

  const handleDemoMode = async () => {
    try {
      console.log("[AUTH] Initiating explicit Demo Mode authentication");
      setEmail('test@gig.com');
      setPassword('123456');
      toast.info("Demo credentials loaded. Attempting Auto-login...");
      setIsWorking(true);
      
      let { data, error } = await withTimeoutObj(
         supabase.auth.signInWithPassword({ email: 'test@gig.com', password: '123456' }),
         10000,
         "Demo Auth Timeout."
      );
      console.log('[AUTH] Demo Primary Auth Response:', { data, error });
      
      if (error && (error.message?.toLowerCase().includes('invalid login credentials') || error.message?.toLowerCase().includes('invalid credentials'))) {
         console.warn("[AUTH] Demo record absent. Auto-provisioning generic structural demo payload...");
         
         const { error: signUpError, data: signUpData } = await withTimeoutObj(
            supabase.auth.signUp({
              email: 'test@gig.com', password: '123456', options: { data: { full_name: 'Demo Worker' } }
            }),
            10000,
            "Demo Auto-Registration Timeout."
         );
         console.log('[AUTH] Demo Auto-Registration Response:', { signUpData, signUpError });
         
         if (signUpError && !signUpError.message?.toLowerCase().includes('already registered')) {
             toast.error("Demo auto-provisioning failed: " + signUpError.message);
             return;
         }

         if (signUpData?.user) {
             const newProfile = { id: signUpData.user.id, email: 'test@gig.com', name: 'Demo Worker' };
             console.log('[AUTH] Demo Profile Insert Attempt:', newProfile);
             await withTimeoutObj(supabase.from('profiles').insert(newProfile).select('*').single(), 8000);
         }
         
         const { error: finalError } = await withTimeoutObj(supabase.auth.signInWithPassword({ email: 'test@gig.com', password: '123456' }), 8000);
         if (finalError) {
             toast.error("Network validation locked out demo context. Ensure API nodes are active.");
             return;
         }
      } else if (error) {
         toast.error("Login verification barrier: " + error.message);
         return;
      }
      
      console.log("[AUTH] Demo Setup Validated. Initiating Redirect.");
      toast.success("Authenticating Demo Context.");
      navigate('/dashboard');
    } catch (err: any) {
      console.error("[AUTH] Fatal Demo Auth Exception:", err);
      toast.error(err?.message || "Service temporarily unavailable.");
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <div className="min-h-screen bg-background relative flex flex-col justify-center overflow-hidden">
      {/* Premium Background Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-accent/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-10">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/')}
          className="rounded-full hover:bg-white/5"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </Button>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-full">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <span className="text-xs font-semibold text-primary tracking-wide">SECURE LOGIN</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col items-center justify-center p-6 z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="w-full max-w-md bg-card/60 backdrop-blur-xl border border-white/10 p-8 rounded-[2rem] shadow-2xl space-y-8 relative overflow-hidden"
        >
          {/* Subtle inner glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none" />

          {/* Icon & Title */}
          <div className="relative text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-primary/60 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30">
              <Mail className="w-8 h-8 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-2">
                {isLoginMode ? "Welcome back" : "Create Account"}
              </h2>
              <p className="text-muted-foreground text-sm">
                Enter your Email to access GigKavacham securely
              </p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.form
              key={isLoginMode ? 'login' : 'register'}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6 relative"
              onSubmit={handleAuth}
            >
              <div className="space-y-4">
                  <AnimatePresence>
                    {!isLoginMode && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, overflow: 'hidden' }}
                        animate={{ opacity: 1, height: 'auto', overflow: 'visible' }}
                        exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                      >
                        <div className="flex items-center gap-3 p-2 bg-muted/30 border border-white/5 rounded-2xl focus-within:ring-2 focus-within:ring-primary/50 focus-within:bg-muted/50 transition-all mb-4">
                          <div className="pl-4 pr-3 py-2 border-r border-white/10 flex items-center justify-center">
                            <User className="w-5 h-5 text-muted-foreground" />
                          </div>
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={nameInput}
                            onChange={(e) => setNameInput(e.target.value)}
                            className="flex-1 bg-transparent border-0 text-base font-medium placeholder:text-muted-foreground/40 focus:outline-none focus:ring-0 px-2"
                            disabled={isWorking}
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex items-center gap-3 p-2 bg-muted/30 border border-white/5 rounded-2xl focus-within:ring-2 focus-within:ring-primary/50 focus-within:bg-muted/50 transition-all">
                    <div className="pl-4 pr-3 py-2 border-r border-white/10 flex items-center justify-center">
                      <Mail className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <input
                      type="email"
                      placeholder="worker@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="flex-1 bg-transparent border-0 text-base font-medium placeholder:text-muted-foreground/40 focus:outline-none focus:ring-0 px-2"
                      disabled={isWorking}
                    />
                  </div>

                  <div className="flex items-center gap-3 p-2 bg-muted/30 border border-white/5 rounded-2xl focus-within:ring-2 focus-within:ring-primary/50 focus-within:bg-muted/50 transition-all">
                    <div className="pl-4 pr-3 py-2 border-r border-white/10 flex items-center justify-center">
                      <Lock className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="flex-1 bg-transparent border-0 text-lg font-medium tracking-widest placeholder:tracking-normal placeholder:text-muted-foreground/40 focus:outline-none focus:ring-0 px-2"
                      disabled={isWorking}
                    />
                  </div>
              </div>

              <div className="space-y-3 pt-2">
                <Button
                  type="submit"
                  size="lg"
                  className="w-full h-14 rounded-xl text-base font-semibold group"
                  disabled={isWorking}
                >
                  {isWorking ? (
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                        Authenticating...
                    </div>
                  ) : (
                    <>
                      {isLoginMode ? "Secure Login" : "Create Safe Account"}
                      {isLoginMode ? <LogIn className="w-4 h-4 ml-2 group-hover:translate-x-1" /> : <UserPlus className="w-4 h-4 ml-2 group-hover:scale-110" />}
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  onClick={handleDemoMode}
                  variant="outline"
                  className="w-full h-12 rounded-xl text-sm font-semibold bg-accent/5 border-accent/20 hover:bg-accent/10 hover:text-accent-foreground text-accent"
                  disabled={isWorking}
                >
                  Use Demo Account
                </Button>
                <div className="text-center w-full block">
                   <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground mt-1 text-center">Use demo account for quick access</p>
                </div>
              </div>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setIsLoginMode(!isLoginMode)}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors underline-offset-4 hover:underline"
                  disabled={isWorking}
                >
                  {isLoginMode ? "Need an account? Register" : "Already have an account? Login"}
                </button>
              </div>
            </motion.form>
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}

