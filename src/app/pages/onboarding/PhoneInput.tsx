import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { ArrowLeft, Smartphone, ShieldCheck, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

export default function PhoneInput() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpSent, setOtpSent] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleSendOTP = () => {
    if (phone.length === 10) {
      setOtpSent(true);
      toast.success('Secure OTP sent via SMS');
    } else {
      toast.error('Please enter a valid 10-digit number');
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-advance relative to input
    if (value !== '' && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOTP = () => {
    if (otp.join('').length === 6) {
      setIsVerifying(true);
      setTimeout(() => {
        toast.success('Verification complete');
        navigate('/onboarding/details');
      }, 800);
    } else {
      toast.error('Please complete the 6-digit OTP');
    }
  };

  // Auto verify when 6 digits entered
  useEffect(() => {
    if (otp.join('').length === 6 && otpSent) {
      handleVerifyOTP();
    }
  }, [otp]);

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
          onClick={() => navigate(-1)}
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
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md bg-card/60 backdrop-blur-xl border border-white/10 p-8 rounded-[2rem] shadow-2xl space-y-8 relative overflow-hidden"
        >
          {/* Subtle inner glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none" />

          {/* Icon & Title */}
          <div className="relative text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-primary/60 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30">
              <Smartphone className="w-8 h-8 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-2">
                {otpSent ? "Verify number" : "Welcome back"}
              </h2>
              <p className="text-muted-foreground text-sm">
                {otpSent 
                  ? `Enter the 6-digit code sent to +91 ${phone}` 
                  : "Enter your phone number to access GigKavacham"}
              </p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {!otpSent ? (
              <motion.div
                key="phone-form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6 relative"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3 p-2 bg-muted/30 border border-white/5 rounded-2xl focus-within:ring-2 focus-within:ring-primary/50 focus-within:bg-muted/50 transition-all">
                    <div className="pl-4 pr-3 py-2 border-r border-white/10 flex items-center justify-center">
                      <span className="font-semibold tracking-wider text-muted-foreground">+91</span>
                    </div>
                    <input
                      type="tel"
                      placeholder="98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      className="flex-1 bg-transparent border-0 text-xl font-medium tracking-widest placeholder:text-muted-foreground/30 focus:outline-none focus:ring-0 px-2"
                      maxLength={10}
                    />
                  </div>
                </div>

                <Button
                  onClick={handleSendOTP}
                  size="lg"
                  className="w-full h-14 rounded-xl text-base font-semibold group"
                  disabled={phone.length < 10}
                >
                  Continue
                  <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="otp-form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-8 relative"
              >
                <div className="flex justify-between gap-2 px-2">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => { otpRefs.current[idx] = el; }}
                      type="text"
                      inputMode="numeric"
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className="w-12 h-14 bg-muted/30 border border-white/10 rounded-xl text-center text-2xl font-semibold tracking-widest focus:bg-primary/5 focus:border-primary/50 focus:outline-none transition-all shadow-inner"
                      maxLength={1}
                      disabled={isVerifying}
                    />
                  ))}
                </div>

                <div className="space-y-4">
                  <Button
                    onClick={handleVerifyOTP}
                    size="lg"
                    className="w-full h-14 rounded-xl text-base font-semibold"
                    disabled={isVerifying || otp.join('').length < 6}
                  >
                    {isVerifying ? (
                      <div className="flex items-center gap-2">
                         <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                         Verifying...
                      </div>
                    ) : "Verify Securely"}
                  </Button>

                  <div className="text-center">
                    <button
                      onClick={() => { setOtpSent(false); setOtp(['','','','','','']) }}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors underline-offset-4 hover:underline"
                      disabled={isVerifying}
                    >
                      Wrong number? Edit
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}

