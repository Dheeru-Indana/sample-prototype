import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Switch } from '../../components/ui/switch';
import { ArrowLeft, Shield, CheckCircle2, Calendar, CreditCard, Pause, Play } from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { PLANS } from '../../lib/mock-data';
import { toast } from 'sonner';

export default function PolicyManagement() {
  const navigate = useNavigate();
  const { userData, setUserData } = useApp();
  const [isPaused, setIsPaused] = useState(false);

  const selectedPlan = PLANS.find((p) => p.id === userData?.selectedPlan);

  const handlePauseToggle = () => {
    setIsPaused(!isPaused);
    toast.success(isPaused ? 'Coverage resumed' : 'Coverage paused');
  };

  const handleChangePlan = (planId: string) => {
    if (userData) {
      setUserData({ ...userData, selectedPlan: planId });
      toast.success('Plan updated successfully');
    }
  };

  return (
    <div className="min-h-screen bg-background pb-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary to-primary/80 text-white p-6 pb-8 rounded-b-3xl">
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="text-white hover:bg-white/10 rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-semibold">My Policy</h1>
        </div>

        {/* Policy Header Card */}
        <Card className="bg-white/10 backdrop-blur-sm border-white/20 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Shield className="w-6 h-6" />
              <div>
                <p className="text-sm opacity-90">Current Plan</p>
                <p className="text-xl font-semibold">{selectedPlan?.name}</p>
              </div>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
              isPaused ? 'bg-warning text-warning-foreground' : 'bg-accent text-accent-foreground'
            }`}>
              {isPaused ? 'Paused' : 'Active'}
            </div>
          </div>
        </Card>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6 -mt-4">
        {/* Plan Details */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Plan Details</h3>
          
          <div className="space-y-4">
            <DetailRow
              icon={<CreditCard className="w-5 h-5" />}
              label="Weekly Premium"
              value={`₹${selectedPlan?.price}`}
            />
            <DetailRow
              icon={<Shield className="w-5 h-5" />}
              label="Weekly Coverage"
              value={`₹${selectedPlan?.coverage.toLocaleString('en-IN')}`}
            />
            <DetailRow
              icon={<CheckCircle2 className="w-5 h-5" />}
              label="Max Payout per Event"
              value={`₹${selectedPlan?.maxPayout.toLocaleString('en-IN')}`}
            />
            <DetailRow
              icon={<Calendar className="w-5 h-5" />}
              label="Next Renewal"
              value="March 25, 2026"
            />
          </div>

          <div className="mt-6 pt-4 border-t border-border">
            <h4 className="text-sm font-semibold mb-2">Covered Triggers</h4>
            <div className="flex flex-wrap gap-2">
              {selectedPlan?.triggers.map((trigger) => (
                <div
                  key={trigger}
                  className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium"
                >
                  {trigger}
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Pause Coverage */}
        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center">
                {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
              </div>
              <div>
                <h4 className="font-semibold">Pause Coverage</h4>
                <p className="text-sm text-muted-foreground">
                  Temporarily pause your protection
                </p>
              </div>
            </div>
            <Switch checked={isPaused} onCheckedChange={handlePauseToggle} />
          </div>

          {isPaused && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4 p-3 bg-warning/10 border border-warning/20 rounded-xl"
            >
              <p className="text-sm">
                ⚠️ Your coverage is paused. You won't receive payouts during this period.
              </p>
            </motion.div>
          )}
        </Card>

        {/* Change Plan */}
        <div className="space-y-4">
          <h3 className="font-semibold">Change Plan</h3>
          
          <div className="space-y-3">
            {PLANS.map((plan) => (
              <PlanOption
                key={plan.id}
                plan={plan}
                isSelected={userData?.selectedPlan === plan.id}
                onSelect={() => handleChangePlan(plan.id)}
              />
            ))}
          </div>
        </div>

        {/* Danger Zone */}
        <Card className="p-6 border-destructive/20 bg-destructive/5">
          <h4 className="font-semibold mb-2 text-destructive">Cancel Policy</h4>
          <p className="text-sm text-muted-foreground mb-4">
            You can cancel your policy at any time. Your coverage will remain active until the end of the current billing period.
          </p>
          <Button
            variant="destructive"
            onClick={() => toast.info('Policy cancellation is not available in demo mode')}
          >
            Cancel Policy
          </Button>
        </Card>
      </div>
    </div>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="text-muted-foreground">{icon}</div>
        <span className="text-sm">{label}</span>
      </div>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

function PlanOption({
  plan,
  isSelected,
  onSelect,
}: {
  plan: typeof PLANS[0];
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <Card
      onClick={onSelect}
      className={`p-4 cursor-pointer transition-all ${
        isSelected ? 'border-primary border-2 bg-primary/5' : 'hover:border-primary/50'
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-semibold">{plan.name}</h4>
          <p className="text-sm text-muted-foreground">₹{plan.price}/week</p>
        </div>
        {isSelected && (
          <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4 text-primary-foreground" />
          </div>
        )}
      </div>
    </Card>
  );
}
