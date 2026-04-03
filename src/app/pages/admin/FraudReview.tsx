import { Card } from '../../components/ui/card';
import { AdminLayout } from '../../components/AdminLayout';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { AlertTriangle, MapPin, X, Check, Navigation, ShieldAlert, Cpu } from 'lucide-react';
import { FRAUD_REVIEWS } from '../../lib/mock-data';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../components/ui/utils';
import { toast } from 'sonner';
import { useState } from 'react';

export default function AdminFraudReview() {
  const [reviews, setReviews] = useState(FRAUD_REVIEWS);

  const handleApprove = (id: string) => {
    toast.success('Investigation closed. Claim approved automatically.');
    setReviews(reviews.filter(r => r.id !== id));
  };

  const handleReject = (id: string) => {
    toast.error('Investigation closed. Claim rejected and flagged.');
    setReviews(reviews.filter(r => r.id !== id));
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  return (
    <AdminLayout>
      <div className="p-8 space-y-8 relative">
        {/* Ambient Glows */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-warning/5 rounded-full blur-[120px] pointer-events-none -z-10" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-destructive/5 rounded-full blur-[120px] pointer-events-none -z-10" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-border pb-6">
          <div className="flex items-center gap-4">
             <div className="w-14 h-14 bg-card rounded-2xl border border-border flex items-center justify-center shadow-[0_0_30px_-5px_rgba(239,68,68,0.3)] backdrop-blur-sm">
                <ShieldAlert className="w-7 h-7 text-warning" />
             </div>
             <div>
               <h1 className="text-3xl font-bold tracking-tight text-foreground drop-shadow-sm">Fraud Intelligence Team</h1>
               <div className="flex items-center gap-2 text-muted-foreground mt-1 text-sm font-medium">
                 <Cpu className="w-4 h-4 text-primary" />
                 <span>Kavach-AI flagged anomalies awaiting human review</span>
               </div>
             </div>
          </div>
        </div>

        {/* Stats */}
        <motion.div 
           initial={{ opacity: 0, y: 15 }}
           animate={{ opacity: 1, y: 0 }}
           className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <Card className="p-6 bg-card/80 backdrop-blur-xl border-border shadow-sm relative overflow-hidden group">
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Queue Depth</p>
                <p className="text-4xl font-bold">{reviews.length}</p>
              </div>
              <div className="w-14 h-14 bg-warning/10 border border-warning/20 rounded-2xl flex items-center justify-center shadow-inner">
                <AlertTriangle className="w-6 h-6 text-warning" />
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-card/80 backdrop-blur-xl border-border shadow-sm relative overflow-hidden group">
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Critical Risk (&gt;70%)</p>
                <p className="text-4xl font-bold text-destructive">
                  {reviews.filter((r) => r.fraudProbability > 0.7).length}
                </p>
              </div>
              <div className="w-14 h-14 bg-destructive/10 border border-destructive/20 rounded-2xl flex items-center justify-center shadow-inner">
                <ShieldAlert className="w-6 h-6 text-destructive" />
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-card/80 backdrop-blur-xl border-border shadow-sm relative overflow-hidden group">
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Exposure Value</p>
                <p className="text-4xl font-bold text-foreground">
                  ₹{reviews.reduce((sum, r) => sum + r.claimAmount, 0).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="w-14 h-14 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center shadow-inner">
                <AlertTriangle className="w-6 h-6 text-primary" />
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Review Cards */}
        <motion.div 
          variants={containerVariants as any}
          initial="hidden"
          animate="show"
          className="space-y-6"
        >
          <AnimatePresence>
            {reviews.map((review) => (
              <motion.div
                key={review.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.3 }}
              >
                <FraudReviewCard review={review} onApprove={handleApprove} onReject={handleReject} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Empty State */}
        {reviews.length === 0 && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="p-16 bg-card/80 backdrop-blur-md border border-border shadow-md flex flex-col items-center justify-center">
              <div className="w-20 h-20 bg-accent/10 border border-accent/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_-10px_rgba(34,197,94,0.4)]">
                <Check className="w-10 h-10 text-accent" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-2 tracking-tight">Zero Anomalies Detected</h3>
              <p className="text-muted-foreground font-medium">
                The AI risk engine has cleared all pending resolutions.
              </p>
            </Card>
          </motion.div>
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
    <Card className="overflow-hidden bg-card/80 backdrop-blur-xl border border-border rounded-[1.5rem] shadow-xl">
      {/* Header */}
      <div className={cn(
        'p-6 border-b flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative overflow-hidden',
        riskLevel === 'high' ? 'bg-destructive/10 border-destructive/20' : 
        riskLevel === 'medium' ? 'bg-warning/10 border-warning/20' : 'bg-card border-border'
      )}>
        {riskLevel === 'high' && <div className="absolute inset-0 bg-destructive/10 blink-slow pointer-events-none" />}
        <div className="flex items-center gap-4 relative z-10">
          <div className={cn(
            'w-14 h-14 rounded-2xl flex items-center justify-center border shadow-inner',
            riskLevel === 'high' ? 'bg-destructive/10 border-destructive/30 text-destructive shadow-[0_0_20px_-5px_rgba(239,68,68,0.4)]' : 
            riskLevel === 'medium' ? 'bg-warning/10 border-warning/30 text-warning shadow-[0_0_20px_-5px_rgba(234,179,8,0.4)]' : 
            'bg-muted/50 border-border text-muted-foreground'
          )}>
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h3 className="font-bold text-[19px] tracking-tight text-foreground">{review.workerName}</h3>
              <Badge variant="outline" className={cn(
                 "uppercase text-[10px] tracking-wider font-bold px-2 py-0.5",
                 riskLevel === 'high' ? 'border-destructive/40 text-destructive bg-destructive/10' :
                 riskLevel === 'medium' ? 'border-warning/40 text-warning bg-warning/10' :
                 'border-border text-muted-foreground'
              )}>
                {riskLevel} RISK
              </Badge>
            </div>
            <p className="text-sm font-medium text-muted-foreground font-mono">ID: {review.workerId} <span className="mx-2 text-muted-foreground/50">|</span> <span className="font-sans">{review.zone}</span></p>
          </div>
        </div>

        <div className="text-right bg-muted/40 px-5 py-3 rounded-2xl border border-border relative z-10">
          <p className="text-xs font-semibold text-muted-foreground tracking-wider uppercase mb-1">Exposure</p>
          <p className="text-2xl font-bold tracking-tight text-foreground">₹{review.claimAmount.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Details */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8 relative">
        {/* Probability Glow */}
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[200px] h-[200px] bg-destructive/5 rounded-full blur-[80px] pointer-events-none" />

        {/* Left Column */}
        <div className="space-y-8 relative z-10">
          {/* Fraud Probability */}
          <div className="p-5 rounded-2xl bg-muted/40 border border-border">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                 <Cpu className="w-4 h-4 text-muted-foreground" />
                 <span className="text-sm font-bold tracking-wide uppercase text-muted-foreground">Kavach-AI Confidence Score</span>
              </div>
              <span className={cn(
                "text-2xl font-bold tracking-tight drop-shadow-sm",
                riskLevel === 'high' ? 'text-destructive' : riskLevel === 'medium' ? 'text-warning' : 'text-primary'
              )}>
                {(review.fraudProbability * 100).toFixed(0)}%
              </span>
            </div>
            <div className="h-2.5 bg-secondary rounded-full overflow-hidden border border-border">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${review.fraudProbability * 100}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className={cn(
                  "h-full rounded-full relative shadow-[0_0_10px_rgba(0,0,0,0.5)]",
                  riskLevel === 'high' ? 'bg-destructive' : riskLevel === 'medium' ? 'bg-warning' : 'bg-primary'
                )}
              >
                 <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/30" />
              </motion.div>
            </div>
          </div>

          {/* Issues */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Detected Anomalies
            </h4>
            <div className="space-y-2">
              {review.issues.map((issue, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3.5 bg-card border border-border rounded-xl hover:bg-muted/50 transition-colors"
                >
                  <span className="text-[15px] font-medium text-foreground/90">{issue.type}</span>
                  <Badge
                    variant={issue.severity === 'high' ? 'destructive' : 'secondary'}
                    className={cn(
                      "font-semibold tracking-wide uppercase text-[10px]",
                      issue.severity === 'high' && "bg-destructive/20 text-destructive border-transparent"
                    )}
                  >
                    {issue.severity} flag
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Location */}
        <div className="relative z-10">
          <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
             <MapPin className="w-4 h-4" /> Telemetry Analysis
          </h4>
          <Card className="p-6 bg-muted/40 border border-border rounded-2xl h-[calc(100%-2.5rem)]">
            <div className="space-y-6">
              <div className="relative pl-6 border-l-2 border-primary/30 pb-6">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary/20 border-2 border-primary flex items-center justify-center">
                   <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[13px] font-bold uppercase tracking-wider text-muted-foreground">Historical Baseline (Device)</span>
                </div>
                <p className="text-[15px] font-mono text-foreground/90 tracking-tight">
                  {review.lastKnownLocation.lat.toFixed(4)}, {review.lastKnownLocation.lng.toFixed(4)}
                </p>
              </div>

              <div className="relative pl-6 border-l-2 border-destructive/30">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-destructive/20 border-2 border-destructive flex items-center justify-center">
                   <div className="w-1.5 h-1.5 bg-destructive rounded-full blink" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[13px] font-bold uppercase tracking-wider text-muted-foreground">Claim Initiation Vector</span>
                </div>
                <p className="text-[15px] font-mono text-foreground/90 tracking-tight">
                  {review.claimLocation.lat.toFixed(4)}, {review.claimLocation.lng.toFixed(4)}
                </p>
              </div>

              <div className="pt-6 mt-2 border-t border-border">
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-xl flex items-start gap-3 text-destructive">
                   <Navigation className="w-5 h-5 flex-shrink-0 mt-0.5" />
                   <div>
                     <p className="text-sm font-bold">Geographic Discrepancy Detected</p>
                     <p className="text-xs font-medium opacity-80 mt-1">Claim initiated ~2.3 km outside of historical operating bounding box.</p>
                   </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Actions */}
      <div className="p-5 border-t border-border bg-muted/40">
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3">
          <Button
            variant="outline"
            className="w-full sm:w-auto gap-2 h-11 px-6 rounded-xl border-border bg-transparent hover:bg-muted"
            onClick={() => onReject(review.id)}
          >
            <X className="w-4 h-4 text-destructive" />
            <span className="font-semibold text-destructive">Reject & Seal</span>
          </Button>
          <Button
            variant="secondary"
            className="w-full sm:w-auto gap-2 bg-accent/10 border border-accent/20 hover:bg-accent/20 text-accent h-11 px-6 rounded-xl"
            onClick={() => onApprove(review.id)}
          >
            <Check className="w-4 h-4" />
            <span className="font-semibold">Override & Approve</span>
          </Button>
        </div>
      </div>
      
      <style>{`
        .blink-slow {
          animation: blink-slow 3s ease-in-out infinite;
        }
        @keyframes blink-slow {
          0%, 100% { opacity: 0; }
          50% { opacity: 1; }
        }
      `}</style>
    </Card>
  );
}

