import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Bell, Shield, Activity, FileText, Settings, Eye, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { PLANS, MOCK_CLAIMS } from '../../lib/mock-data';
import { cn } from '../../components/ui/utils';

export default function Dashboard() {
  const navigate = useNavigate();
  const { userData, disruptionState, toggleDisruptionDemo } = useApp();

  const selectedPlan = PLANS.find((p) => p.id === userData?.selectedPlan);
  const totalPayouts = MOCK_CLAIMS.reduce((sum, claim) => sum + claim.amount, 0);

  const getStatusColor = () => {
    switch (disruptionState.status) {
      case 'safe':
        return 'text-accent';
      case 'risk':
        return 'text-warning';
      case 'triggered':
        return 'text-destructive';
    }
  };

  const getStatusLabel = () => {
    switch (disruptionState.status) {
      case 'safe':
        return 'All Clear';
      case 'risk':
        return 'Risk Alert';
      case 'triggered':
        return 'Payout Triggered';
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary to-primary/80 text-white p-6 pb-8 rounded-b-3xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-sm opacity-90">Good morning,</p>
            <h1 className="text-2xl font-semibold">{userData?.name}</h1>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/notifications')}
            className="text-white hover:bg-white/10 rounded-full"
          >
            <Bell className="w-5 h-5" />
          </Button>
        </div>

        {/* Policy Card */}
        <Card className="bg-white/10 backdrop-blur-sm border-white/20 p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm opacity-90">Current Plan</p>
                <p className="font-semibold text-lg">{selectedPlan?.name}</p>
              </div>
            </div>
            <div className="px-3 py-1 bg-accent rounded-full text-xs font-semibold">
              Active
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <p className="text-sm opacity-90">Coverage</p>
              <p className="font-semibold">₹{selectedPlan?.coverage.toLocaleString('en-IN')}</p>
            </div>
            <div>
              <p className="text-sm opacity-90">Renewal</p>
              <p className="font-semibold">Mar 25, 2026</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Main Content */}
      <div className="p-6 space-y-6 -mt-4">
        {/* Live Zone Status */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Live Zone Status</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/disruption-live')}
              className="text-primary"
            >
              <Eye className="w-4 h-4 mr-1" />
              View Live
            </Button>
          </div>

          <div className="space-y-4">
            {/* DCS Score */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Disruption Score (DCS)</span>
                <span className={cn('font-semibold', getStatusColor())}>
                  {disruptionState.dcs}/100
                </span>
              </div>
              <div className="h-3 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className={cn(
                    'h-full transition-colors',
                    disruptionState.status === 'safe' && 'bg-accent',
                    disruptionState.status === 'risk' && 'bg-warning',
                    disruptionState.status === 'triggered' && 'bg-destructive'
                  )}
                  initial={{ width: 0 }}
                  animate={{ width: `${disruptionState.dcs}%` }}
                  transition={{ duration: 0.8 }}
                />
              </div>
            </div>

            {/* Status Badge */}
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
              <div className="flex items-center gap-3">
                <Activity className={cn('w-5 h-5', getStatusColor())} />
                <span className="font-semibold">{getStatusLabel()}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={toggleDisruptionDemo}
              >
                Toggle Demo
              </Button>
            </div>
          </div>
        </Card>

        {/* Earnings Protection */}
        <Card className="p-6 bg-accent/5 border-accent/20">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-6 h-6 text-accent" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold mb-1">Total Payouts Received</h3>
              <p className="text-sm text-muted-foreground mb-3">
                This month
              </p>
              <div className="text-3xl font-bold text-accent">
                ₹{totalPayouts.toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <ActionCard
            icon={<FileText className="w-5 h-5" />}
            label="View Policy"
            onClick={() => navigate('/policy-management')}
          />
          <ActionCard
            icon={<Activity className="w-5 h-5" />}
            label="Claim History"
            onClick={() => navigate('/claims-history')}
          />
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}

function ActionCard({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <Card
      onClick={onClick}
      className="p-4 cursor-pointer hover:border-primary/50 transition-colors"
    >
      <div className="flex flex-col items-center text-center gap-2">
        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
          {icon}
        </div>
        <span className="text-sm font-medium">{label}</span>
      </div>
    </Card>
  );
}

function BottomNav() {
  const navigate = useNavigate();

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border p-4">
      <div className="max-w-md mx-auto grid grid-cols-4 gap-2">
        <NavItem
          icon={<Shield className="w-5 h-5" />}
          label="Home"
          active
          onClick={() => navigate('/dashboard')}
        />
        <NavItem
          icon={<Activity className="w-5 h-5" />}
          label="Live"
          onClick={() => navigate('/disruption-live')}
        />
        <NavItem
          icon={<FileText className="w-5 h-5" />}
          label="Claims"
          onClick={() => navigate('/claims-history')}
        />
        <NavItem
          icon={<Settings className="w-5 h-5" />}
          label="Policy"
          onClick={() => navigate('/policy-management')}
        />
      </div>
    </div>
  );
}

function NavItem({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-col items-center gap-1 py-2 transition-colors',
        active ? 'text-primary' : 'text-muted-foreground'
      )}
    >
      {icon}
      <span className="text-xs">{label}</span>
    </button>
  );
}
