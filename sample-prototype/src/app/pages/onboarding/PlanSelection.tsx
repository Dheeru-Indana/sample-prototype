import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { ArrowLeft, Check, Shield } from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { PLANS } from '../../lib/mock-data';
import { cn } from '../../components/ui/utils';

export default function PlanSelection() {
  const navigate = useNavigate();
  const { userData, setUserData } = useApp();
  const [selectedPlan, setSelectedPlan] = useState(userData?.selectedPlan || 'standard');

  const handleContinue = () => {
    if (userData) {
      setUserData({ ...userData, selectedPlan });
    }
    navigate('/onboarding/payment');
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
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-primary w-3/4 transition-all duration-300"></div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 overflow-auto pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md mx-auto space-y-6"
        >
          {/* Title */}
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-semibold">Choose Your Plan</h2>
            <p className="text-muted-foreground">
              Select the coverage that works best for you
            </p>
          </div>

          {/* Plans */}
          <div className="space-y-4">
            {PLANS.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                isSelected={selectedPlan === plan.id}
                onClick={() => setSelectedPlan(plan.id)}
              />
            ))}
          </div>

          {/* Info */}
          <Card className="p-4 bg-muted/50">
            <p className="text-sm text-center">
              💡 You can change or cancel your plan anytime
            </p>
          </Card>
        </motion.div>
      </div>

      {/* Fixed Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-card border-t border-border">
        <div className="max-w-md mx-auto">
          <Button
            onClick={handleContinue}
            size="lg"
            className="w-full h-14"
          >
            Continue to Payment
          </Button>
        </div>
      </div>
    </div>
  );
}

function PlanCard({
  plan,
  isSelected,
  onClick,
}: {
  plan: typeof PLANS[0];
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <Card
      onClick={onClick}
      className={cn(
        'p-6 cursor-pointer transition-all relative',
        isSelected
          ? 'border-primary border-2 bg-primary/5'
          : 'border-border hover:border-primary/50'
      )}
    >
      {plan.recommended && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <div className="bg-accent text-accent-foreground px-3 py-1 rounded-full text-xs font-semibold">
            Recommended
          </div>
        </div>
      )}

      {isSelected && (
        <div className="absolute top-4 right-4">
          <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
            <Check className="w-4 h-4 text-primary-foreground" />
          </div>
        </div>
      )}

      <div className="space-y-4">
        {/* Plan Header */}
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{plan.name}</h3>
            <p className="text-sm text-muted-foreground">{plan.description}</p>
          </div>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold">₹{plan.price}</span>
          <span className="text-muted-foreground">/week</span>
        </div>

        {/* Features */}
        <div className="space-y-2">
          <FeatureItem text={`Weekly coverage: ₹${plan.coverage.toLocaleString('en-IN')}`} />
          <FeatureItem text={`Max payout per event: ₹${plan.maxPayout.toLocaleString('en-IN')}`} />
          <FeatureItem text={`Triggers: ${plan.triggers.join(', ')}`} />
        </div>
      </div>
    </Card>
  );
}

function FeatureItem({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2">
      <Check className="w-4 h-4 text-accent flex-shrink-0" />
      <span className="text-sm">{text}</span>
    </div>
  );
}
