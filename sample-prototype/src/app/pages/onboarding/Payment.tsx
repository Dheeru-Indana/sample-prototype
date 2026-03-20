import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { ArrowLeft, CreditCard, Smartphone } from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { PLANS } from '../../lib/mock-data';

export default function Payment() {
  const navigate = useNavigate();
  const { userData } = useApp();
  const [upiId, setUpiId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const selectedPlan = PLANS.find((p) => p.id === userData?.selectedPlan);

  const handlePayment = () => {
    setIsProcessing(true);
    // Simulate payment processing
    setTimeout(() => {
      navigate('/onboarding/success');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="p-4 flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(-1)}
          className="rounded-full"
          disabled={isProcessing}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-primary w-full transition-all duration-300"></div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 overflow-auto pb-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md mx-auto space-y-6"
        >
          {/* Title */}
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-semibold">Complete Payment</h2>
            <p className="text-muted-foreground">
              Secure payment via UPI
            </p>
          </div>

          {/* Plan Summary */}
          <Card className="p-6 bg-primary/5 border-primary/20">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Plan</span>
                <span className="font-semibold">{selectedPlan?.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Coverage</span>
                <span className="font-semibold">
                  ₹{selectedPlan?.coverage.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="h-px bg-border"></div>
              <div className="flex justify-between items-center">
                <span className="font-semibold">Amount to Pay</span>
                <span className="text-2xl font-bold text-primary">
                  ₹{selectedPlan?.price}
                </span>
              </div>
            </div>
          </Card>

          {/* UPI Payment */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Pay with UPI</h3>
                <p className="text-sm text-muted-foreground">
                  Google Pay, PhonePe, Paytm, etc.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm">UPI ID</label>
              <Input
                type="text"
                placeholder="yourname@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="h-12 bg-input-background border-0"
                disabled={isProcessing}
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <QuickUPIButton
                label="GPay"
                onClick={() => setUpiId('user@okicici')}
                disabled={isProcessing}
              />
              <QuickUPIButton
                label="PhonePe"
                onClick={() => setUpiId('user@ybl')}
                disabled={isProcessing}
              />
              <QuickUPIButton
                label="Paytm"
                onClick={() => setUpiId('user@paytm')}
                disabled={isProcessing}
              />
            </div>
          </div>

          {/* Security Note */}
          <Card className="p-4 bg-muted/50">
            <p className="text-sm text-center">
              🔒 Your payment is secure and encrypted
            </p>
          </Card>
        </motion.div>
      </div>

      {/* Fixed Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-card border-t border-border">
        <div className="max-w-md mx-auto">
          <Button
            onClick={handlePayment}
            size="lg"
            className="w-full h-14"
            disabled={!upiId || isProcessing}
          >
            {isProcessing ? 'Processing...' : `Pay ₹${selectedPlan?.price}`}
          </Button>
        </div>
      </div>
    </div>
  );
}

function QuickUPIButton({
  label,
  onClick,
  disabled,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <Button
      variant="outline"
      onClick={onClick}
      className="h-12"
      disabled={disabled}
    >
      {label}
    </Button>
  );
}
