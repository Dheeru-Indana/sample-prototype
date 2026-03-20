import { Card } from '../../components/ui/card';
import { AdminLayout } from '../../components/AdminLayout';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { AlertTriangle, MapPin, X, Check, Navigation } from 'lucide-react';
import { FRAUD_REVIEWS } from '../../lib/mock-data';
import { motion } from 'motion/react';
import { cn } from '../../components/ui/utils';
import { toast } from 'sonner';

export default function AdminFraudReview() {
  const handleApprove = (id: string) => {
    toast.success('Claim approved');
  };

  const handleReject = (id: string) => {
    toast.error('Claim rejected');
  };

  return (
    <AdminLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-semibold mb-2">Fraud Review Panel</h1>
          <p className="text-muted-foreground">
            Review and investigate flagged claims
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Pending Review</p>
                <p className="text-3xl font-bold">{FRAUD_REVIEWS.length}</p>
              </div>
              <div className="w-12 h-12 bg-warning/10 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-warning" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">High Risk</p>
                <p className="text-3xl font-bold">
                  {FRAUD_REVIEWS.filter((r) => r.fraudProbability > 0.7).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-destructive/10 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-destructive" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total at Risk</p>
                <p className="text-3xl font-bold">
                  ₹{FRAUD_REVIEWS.reduce((sum, r) => sum + r.claimAmount, 0).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-primary" />
              </div>
            </div>
          </Card>
        </div>

        {/* Review Cards */}
        <div className="space-y-6">
          {FRAUD_REVIEWS.map((review, index) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <FraudReviewCard review={review} onApprove={handleApprove} onReject={handleReject} />
            </motion.div>
          ))}
        </div>

        {/* Empty State */}
        {FRAUD_REVIEWS.length === 0 && (
          <Card className="p-12">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto">
                <Check className="w-8 h-8 text-accent" />
              </div>
              <h3 className="font-semibold">All Clear!</h3>
              <p className="text-sm text-muted-foreground">
                No fraudulent claims detected at this time
              </p>
            </div>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}

function FraudReviewCard({
  review,
  onApprove,
  onReject,
}: {
  review: typeof FRAUD_REVIEWS[0];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) {
  const riskLevel = review.fraudProbability > 0.7 ? 'high' : review.fraudProbability > 0.5 ? 'medium' : 'low';

  return (
    <Card className="overflow-hidden">
      {/* Header */}
      <div className={cn(
        'p-6 border-b',
        riskLevel === 'high' && 'bg-destructive/5 border-destructive/20',
        riskLevel === 'medium' && 'bg-warning/5 border-warning/20',
        riskLevel === 'low' && 'bg-muted/50'
      )}>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center',
              riskLevel === 'high' && 'bg-destructive/10 text-destructive',
              riskLevel === 'medium' && 'bg-warning/10 text-warning',
              riskLevel === 'low' && 'bg-muted text-muted-foreground'
            )}>
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-1">{review.workerName}</h3>
              <p className="text-sm text-muted-foreground">{review.workerId} • {review.zone}</p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-sm text-muted-foreground mb-1">Claim Amount</p>
            <p className="text-2xl font-bold">₹{review.claimAmount}</p>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Fraud Probability */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Fraud Probability</span>
              <span className="text-lg font-bold text-destructive">
                {(review.fraudProbability * 100).toFixed(0)}%
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-destructive"
                style={{ width: `${review.fraudProbability * 100}%` }}
              />
            </div>
          </div>

          {/* Issues */}
          <div>
            <h4 className="text-sm font-semibold mb-3">Detected Issues</h4>
            <div className="space-y-2">
              {review.issues.map((issue, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                >
                  <span className="text-sm">{issue.type}</span>
                  <Badge
                    variant={issue.severity === 'high' ? 'destructive' : 'secondary'}
                  >
                    {issue.severity}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Location */}
        <div>
          <h4 className="text-sm font-semibold mb-3">Location Analysis</h4>
          <Card className="p-4 bg-muted/30">
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">Last Known Location</span>
                </div>
                <p className="text-sm text-muted-foreground ml-6">
                  {review.lastKnownLocation.lat.toFixed(4)}, {review.lastKnownLocation.lng.toFixed(4)}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Navigation className="w-4 h-4 text-destructive" />
                  <span className="text-sm font-medium">Claim Location</span>
                </div>
                <p className="text-sm text-muted-foreground ml-6">
                  {review.claimLocation.lat.toFixed(4)}, {review.claimLocation.lng.toFixed(4)}
                </p>
              </div>

              <div className="pt-4 border-t border-border">
                <p className="text-sm font-medium text-destructive">
                  ⚠️ Distance mismatch: ~2.3 km
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Actions */}
      <div className="p-6 border-t border-border bg-muted/30">
        <div className="flex items-center justify-end gap-3">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => onReject(review.id)}
          >
            <X className="w-4 h-4" />
            Reject Claim
          </Button>
          <Button
            className="gap-2 bg-accent hover:bg-accent/90"
            onClick={() => onApprove(review.id)}
          >
            <Check className="w-4 h-4" />
            Approve Anyway
          </Button>
        </div>
      </div>
    </Card>
  );
}
