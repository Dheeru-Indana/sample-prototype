import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { ArrowLeft, CheckCircle2, Cloud, Wind, AlertCircle, Filter } from 'lucide-react';
import { motion } from 'motion/react';
import { MOCK_CLAIMS } from '../../lib/mock-data';

export default function ClaimsHistory() {
  const navigate = useNavigate();

  const totalAmount = MOCK_CLAIMS.reduce((sum, claim) => sum + claim.amount, 0);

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
          <h1 className="text-2xl font-semibold">Claims History</h1>
        </div>

        {/* Summary Card */}
        <Card className="bg-white/10 backdrop-blur-sm border-white/20 p-5">
          <p className="text-sm opacity-90 mb-1">Total Payouts Received</p>
          <p className="text-3xl font-bold">₹{totalAmount.toLocaleString('en-IN')}</p>
          <p className="text-sm opacity-90 mt-2">{MOCK_CLAIMS.length} payouts this month</p>
        </Card>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4 -mt-4">
        {/* Filters */}
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Filter className="w-4 h-4" />
            Filter
          </Button>
          <div className="flex-1"></div>
        </div>

        {/* Claims List */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-3"
        >
          {MOCK_CLAIMS.map((claim, index) => (
            <motion.div
              key={claim.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <ClaimCard claim={claim} />
            </motion.div>
          ))}
        </motion.div>

        {/* Empty State for Demo */}
        {MOCK_CLAIMS.length === 0 && (
          <Card className="p-12">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
                <AlertCircle className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold">No Claims Yet</h3>
              <p className="text-sm text-muted-foreground">
                Your payouts will appear here when disruptions are detected
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

function ClaimCard({ claim }: { claim: typeof MOCK_CLAIMS[0] }) {
  const getTriggerIcon = () => {
    switch (claim.type) {
      case 'Rain':
        return <Cloud className="w-5 h-5" />;
      case 'AQI':
        return <Wind className="w-5 h-5" />;
      default:
        return <AlertCircle className="w-5 h-5" />;
    }
  };

  const getTriggerColor = () => {
    switch (claim.type) {
      case 'Rain':
        return 'bg-blue-500/10 text-blue-600';
      case 'AQI':
        return 'bg-orange-500/10 text-orange-600';
      default:
        return 'bg-gray-500/10 text-gray-600';
    }
  };

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${getTriggerColor()}`}>
            {getTriggerIcon()}
          </div>
          <div>
            <h4 className="font-semibold">{claim.type} Disruption</h4>
            <p className="text-sm text-muted-foreground">{claim.zone}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-accent">+₹{claim.amount}</p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CheckCircle2 className="w-4 h-4 text-accent" />
          <span>{claim.status}</span>
        </div>
        <span className="text-sm text-muted-foreground">
          {new Date(claim.date).toLocaleDateString('en-IN', {
            month: 'short',
            day: 'numeric',
          })}
        </span>
      </div>
    </Card>
  );
}
