import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { ArrowLeft, Smartphone } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

export default function PhoneInput() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const handleSendOTP = () => {
    if (phone.length === 10) {
      setOtpSent(true);
      toast.success('OTP sent to your phone');
    } else {
      toast.error('Please enter a valid 10-digit phone number');
    }
  };

  const handleVerifyOTP = () => {
    if (otp.length === 6) {
      toast.success('Phone verified successfully!');
      setTimeout(() => navigate('/onboarding/details'), 500);
    } else {
      toast.error('Please enter a valid 6-digit OTP');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="p-4 flex items-center">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(-1)}
          className="rounded-full"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full space-y-8"
        >
          {/* Icon */}
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center">
              <Smartphone className="w-8 h-8 text-primary" />
            </div>
          </div>

          {/* Title */}
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-semibold">Enter your phone number</h2>
            <p className="text-muted-foreground">
              We'll send you a verification code
            </p>
          </div>

          {/* Form */}
          <div className="space-y-6">
            {!otpSent ? (
              <>
                <div className="space-y-2">
                  <label className="text-sm">Phone Number</label>
                  <div className="flex gap-2">
                    <div className="w-16 h-12 bg-input-background rounded-xl flex items-center justify-center">
                      <span className="font-medium">+91</span>
                    </div>
                    <Input
                      type="tel"
                      placeholder="98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      className="flex-1 h-12 bg-input-background border-0 text-base"
                      maxLength={10}
                    />
                  </div>
                </div>

                <Button
                  onClick={handleSendOTP}
                  size="lg"
                  className="w-full h-14"
                >
                  Send OTP
                </Button>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <label className="text-sm">Enter OTP</label>
                  <Input
                    type="text"
                    placeholder="000000"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="h-12 bg-input-background border-0 text-base text-center text-2xl tracking-widest"
                    maxLength={6}
                  />
                </div>

                <Button
                  onClick={handleVerifyOTP}
                  size="lg"
                  className="w-full h-14"
                >
                  Verify & Continue
                </Button>

                <Button
                  onClick={() => setOtpSent(false)}
                  variant="ghost"
                  className="w-full"
                >
                  Change Phone Number
                </Button>
              </>
            )}
          </div>

          {/* Trust Message */}
          <p className="text-center text-sm text-muted-foreground">
            Your data is encrypted and secure
          </p>
        </motion.div>
      </div>
    </div>
  );
}
