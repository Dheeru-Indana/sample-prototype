import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { ArrowLeft, TrendingDown, TrendingUp, Cloud, Wind } from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';

export default function IncomeSandbox() {
  const navigate = useNavigate();
  const { userData } = useApp();

  // Mock calculations
  const weeklyEarnings = userData?.weeklyEarnings || 5000;
  const estimatedLosses = Math.round(weeklyEarnings * 0.18); // 18% average loss
  const potentialProtection = Math.round(weeklyEarnings * 0.15); // 15% protection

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
            <div className="h-full bg-primary w-2/4 transition-all duration-300"></div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 overflow-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md mx-auto space-y-8"
        >
          {/* Title */}
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-semibold">Your Income Protection</h2>
            <p className="text-muted-foreground">
              Here's how Kavacham can help you
            </p>
          </div>

          {/* Estimated Losses */}
          <Card className="p-6 bg-destructive/5 border-destructive/20">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-destructive/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <TrendingDown className="w-6 h-6 text-destructive" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold mb-1">Estimated Past Losses</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Based on disruptions in your zone last month
                </p>
                <div className="text-3xl font-bold text-destructive">
                  ₹{estimatedLosses.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          </Card>

          {/* Potential Benefits */}
          <Card className="p-6 bg-accent/5 border-accent/20">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-6 h-6 text-accent" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold mb-1">Potential Benefits</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  What you could have earned with Kavacham
                </p>
                <div className="text-3xl font-bold text-accent">
                  ₹{potentialProtection.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          </Card>

          {/* Common Triggers */}
          <div className="space-y-4">
            <h3 className="font-semibold">Common Triggers in Your Zone</h3>
            
            <div className="grid grid-cols-2 gap-3">
              <TriggerCard
                icon={<Cloud className="w-5 h-5" />}
                label="Heavy Rain"
                count="4 days"
              />
              <TriggerCard
                icon={<Wind className="w-5 h-5" />}
                label="Poor AQI"
                count="6 days"
              />
            </div>

            <p className="text-sm text-muted-foreground text-center pt-2">
              Last month in {userData?.zone?.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
            </p>
          </div>

          {/* Info */}
          <Card className="p-4 bg-primary/5 border-primary/20">
            <p className="text-sm text-center">
              💡 With Kavacham, you would have received automatic payouts on these disruption days
            </p>
          </Card>

          {/* CTA */}
          <Button
            onClick={() => navigate('/onboarding/plans')}
            size="lg"
            className="w-full h-14"
          >
            See Protection Plans
          </Button>
        </motion.div>
      </div>
    </div>
  );
}

function TriggerCard({ icon, label, count }: { icon: React.ReactNode; label: string; count: string }) {
  return (
    <Card className="p-4">
      <div className="flex flex-col items-center text-center gap-2">
        <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center text-primary">
          {icon}
        </div>
        <div>
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="font-semibold">{count}</div>
        </div>
      </div>
    </Card>
  );
}
