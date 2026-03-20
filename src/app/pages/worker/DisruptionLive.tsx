import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { ArrowLeft, Cloud, Wind, TrendingDown, CheckCircle2, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { cn } from '../../components/ui/utils';
import confetti from 'canvas-confetti';

export default function DisruptionLive() {
  const navigate = useNavigate();
  const { disruptionState } = useApp();
  const [showPayout, setShowPayout] = useState(false);

  useEffect(() => {
    if (disruptionState.status === 'triggered' && !showPayout) {
      setShowPayout(true);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
      });
    } else if (disruptionState.status !== 'triggered') {
      setShowPayout(false);
    }
  }, [disruptionState.status]);

  const getStatusColor = () => {
    switch (disruptionState.status) {
      case 'safe':
        return 'bg-accent';
      case 'risk':
        return 'bg-warning';
      case 'triggered':
        return 'bg-destructive';
    }
  };

  const getStatusText = () => {
    switch (disruptionState.status) {
      case 'safe':
        return 'Normal Conditions';
      case 'risk':
        return 'Warning - High Risk';
      case 'triggered':
        return 'Payout Triggered!';
    }
  };

  return (
    <div className="min-h-screen bg-background">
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
          <h1 className="text-2xl font-semibold">Live Disruption Monitor</h1>
        </div>

        {/* Status Badge */}
        <div className={cn('p-4 rounded-2xl text-center', getStatusColor())}>
          <p className="text-sm opacity-90 mb-1">Current Status</p>
          <p className="text-xl font-bold">{getStatusText()}</p>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6 -mt-4">
        {/* DCS Progress */}
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Disruption Condition Score</h3>
              <span className="text-2xl font-bold text-primary">{disruptionState.dcs}/100</span>
            </div>

            <div className="h-4 bg-muted rounded-full overflow-hidden">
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

            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0 - Safe</span>
              <span>50 - Risk</span>
              <span>80+ - Trigger</span>
            </div>
          </div>
        </Card>

        {/* Indicators */}
        <div className="space-y-3">
          <h3 className="font-semibold">Live Indicators</h3>

          <IndicatorCard
            icon={<Cloud className="w-5 h-5" />}
            label="Rainfall"
            value={`${disruptionState.rainfall}mm/hr`}
            severity={disruptionState.rainfall > 50 ? 'high' : disruptionState.rainfall > 20 ? 'medium' : 'low'}
          />

          <IndicatorCard
            icon={<Wind className="w-5 h-5" />}
            label="Air Quality Index"
            value={disruptionState.aqi.toString()}
            severity={disruptionState.aqi > 300 ? 'high' : disruptionState.aqi > 200 ? 'medium' : 'low'}
          />

          <IndicatorCard
            icon={<TrendingDown className="w-5 h-5" />}
            label="Order Drop"
            value={`${disruptionState.orderDrop}%`}
            severity={disruptionState.orderDrop > 60 ? 'high' : disruptionState.orderDrop > 30 ? 'medium' : 'low'}
          />
        </div>

        {/* Status Messages */}
        <AnimatePresence mode="wait">
          {disruptionState.status === 'safe' && (
            <motion.div
              key="safe"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="p-6 bg-accent/5 border-accent/20">
                <div className="flex items-start gap-4">
                  <CheckCircle2 className="w-6 h-6 text-accent flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold mb-1">All Clear</h4>
                    <p className="text-sm text-muted-foreground">
                      Conditions are normal in your zone. Good time to work!
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {disruptionState.status === 'risk' && (
            <motion.div
              key="risk"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="p-6 bg-warning/5 border-warning/20">
                <div className="flex items-start gap-4">
                  <AlertTriangle className="w-6 h-6 text-warning flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold mb-1">Risk Alert</h4>
                    <p className="text-sm text-muted-foreground">
                      Conditions are worsening. We're monitoring closely. Stay safe!
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {disruptionState.status === 'triggered' && showPayout && (
            <motion.div
              key="triggered"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <Card className="p-6 bg-accent border-accent text-white">
                <div className="text-center space-y-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                    className="flex justify-center"
                  >
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>
                  </motion.div>

                  <div>
                    <h4 className="text-2xl font-bold mb-2">Payout Triggered!</h4>
                    <p className="text-lg opacity-90">₹600 credited to your account</p>
                  </div>

                  <Button
                    onClick={() => navigate('/claims-history')}
                    variant="secondary"
                    size="lg"
                    className="w-full"
                  >
                    View Claim Details
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Info */}
        <Card className="p-4 bg-muted/50">
          <p className="text-sm text-center">
            💡 Updates every 15 minutes. You'll receive a notification when status changes.
          </p>
        </Card>
      </div>
    </div>
  );
}

function IndicatorCard({
  icon,
  label,
  value,
  severity,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  severity: 'low' | 'medium' | 'high';
}) {
  const getSeverityColor = () => {
    switch (severity) {
      case 'low':
        return 'border-accent/20 bg-accent/5';
      case 'medium':
        return 'border-warning/20 bg-warning/5';
      case 'high':
        return 'border-destructive/20 bg-destructive/5';
    }
  };

  const getSeverityTextColor = () => {
    switch (severity) {
      case 'low':
        return 'text-accent';
      case 'medium':
        return 'text-warning';
      case 'high':
        return 'text-destructive';
    }
  };

  return (
    <Card className={cn('p-4', getSeverityColor())}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', getSeverityTextColor())}>
            {icon}
          </div>
          <span className="font-medium">{label}</span>
        </div>
        <span className={cn('text-xl font-bold', getSeverityTextColor())}>{value}</span>
      </div>
    </Card>
  );
}
