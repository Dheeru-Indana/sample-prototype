import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { CheckCircle2, Shield, Zap, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { PLANS } from '../../lib/mock-data';

export default function Success() {
  const navigate = useNavigate();
  const { userData, setIsOnboarded } = useApp();
  const selectedPlan = PLANS.find((p) => p.id === userData?.selectedPlan);

  useEffect(() => {
    // Trigger confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });

    setIsOnboarded(true);
  }, [setIsOnboarded]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full space-y-8"
      >
        {/* Success Icon */}
        <div className="flex justify-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-24 h-24 bg-accent rounded-full flex items-center justify-center"
          >
            <CheckCircle2 className="w-12 h-12 text-white" />
          </motion.div>
        </div>

        {/* Title */}
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-semibold">You're Protected!</h2>
          <p className="text-muted-foreground">
            Your {selectedPlan?.name} plan is now active
          </p>
        </div>

        {/* Policy Card */}
        <Card className="p-6 bg-gradient-to-br from-primary to-primary/80 text-white">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Policy Holder</p>
                <p className="font-semibold text-lg">{userData?.name}</p>
              </div>
              <Shield className="w-8 h-8 opacity-90" />
            </div>

            <div className="h-px bg-white/20"></div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm opacity-90">Coverage</p>
                <p className="font-semibold">
                  ₹{selectedPlan?.coverage.toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className="text-sm opacity-90">Max Payout</p>
                <p className="font-semibold">
                  ₹{selectedPlan?.maxPayout.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            <div className="h-px bg-white/20"></div>

            <div>
              <p className="text-sm opacity-90">Next Renewal</p>
              <p className="font-semibold">March 25, 2026</p>
            </div>
          </div>
        </Card>

        {/* Benefits */}
        <div className="space-y-3">
          <BenefitItem
            icon={<Zap className="w-5 h-5" />}
            text="Automatic payout detection - no claims needed"
          />
          <BenefitItem
            icon={<Clock className="w-5 h-5" />}
            text="Money credited within minutes of trigger"
          />
          <BenefitItem
            icon={<Shield className="w-5 h-5" />}
            text="Protected against rain, AQI, and curfews"
          />
        </div>

        {/* CTA */}
        <div className="space-y-3">
          <Button
            onClick={() => navigate('/dashboard')}
            size="lg"
            className="w-full h-14"
          >
            Go to Dashboard
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            We'll notify you on WhatsApp for any updates
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function BenefitItem({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center flex-shrink-0 text-accent">
        {icon}
      </div>
      <p className="text-sm pt-2">{text}</p>
    </div>
  );
}
