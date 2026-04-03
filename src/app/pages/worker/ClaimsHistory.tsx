import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { ArrowLeft, CheckCircle2, Cloud, Wind, AlertCircle, Filter, FileText } from 'lucide-react';
import { motion } from 'motion/react';
import { MOCK_CLAIMS } from '../../lib/mock-data';
import { AIPanel } from '../../components/AIPanel';
import { cn } from '../../components/ui/utils';

export default function ClaimsHistory() {
  const navigate = useNavigate();

  const totalAmount = MOCK_CLAIMS.reduce((sum, claim) => sum + claim.amount, 0);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  } as any;
  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  } as any;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden pb-12 font-sans selection:bg-primary/20">
      <div className="absolute inset-0 bg-primary/5 pattern-dots pattern-primary/10 pattern-size-4 z-0 pointer-events-none opacity-50" />
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[120px] pointer-events-none z-0 opacity-30" />

      {/* Header */}
      <div className="pt-8 px-6 pb-6 border-b border-border bg-background/50 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="rounded-full bg-card/60 border border-border hover:bg-muted transition-all text-foreground w-11 h-11 shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground mb-0.5">Claims Ledger</h1>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Immutable History</p>
          </div>
        </div>

        {/* Summary Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10">
          <div className="relative group perspective-1000 mt-2">
             <div className="absolute -inset-0.5 bg-gradient-to-r from-accent/50 to-emerald-600/50 rounded-3xl blur opacity-30 group-hover:opacity-60 transition duration-500" />
             <div className="relative bg-card rounded-[1.5rem] p-6 border border-border shadow-xl overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-accent/10 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
                
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1 relative z-10">Total Value Protected</p>
                <p className="text-4xl font-extrabold tracking-tight text-foreground mb-2 relative z-10">₹{totalAmount.toLocaleString('en-IN')}</p>
                
                <div className="flex items-center gap-2 mt-4 inline-flex px-3 py-1 bg-accent/10 border border-accent/20 rounded-full text-xs font-bold text-accent tracking-wide relative z-10">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {MOCK_CLAIMS.length} Verified Settlements
                </div>
             </div>
          </div>
        </motion.div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6 relative z-10">
        {/* Filters */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2 rounded-full border-border bg-muted/50 hover:bg-muted hover:text-foreground transition-all text-xs font-bold h-9">
            <Filter className="w-3.5 h-3.5" />
            Filter by Epoch
          </Button>
          <div className="flex-1"></div>
        </motion.div>

        {/* Claims List */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="space-y-4"
        >
          {MOCK_CLAIMS.map((claim) => (
            <motion.div key={claim.id} variants={itemVariants}>
              <ClaimCard claim={claim} />
            </motion.div>
          ))}
        </motion.div>

        {/* Empty State for Demo */}
        {MOCK_CLAIMS.length === 0 && (
          <Card className="p-10 border border-border bg-card/80 backdrop-blur shadow-sm text-center rounded-[1.5rem]">
            <div className="w-16 h-16 bg-muted border border-border rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-6 h-6 text-muted-foreground" />
            </div>
            <h3 className="font-bold tracking-tight text-lg mb-1">No Claims Registered</h3>
            <p className="text-sm text-muted-foreground font-medium max-w-[250px] mx-auto leading-relaxed">
              Your ledger is clear. Settlements will appear here immediately after oracle verification.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}

function ClaimCard({ claim }: { claim: typeof MOCK_CLAIMS[0] }) {
  const getTriggerIcon = () => {
    switch (claim.type) {
      case 'Rain': return <Cloud className="w-5 h-5" />;
      case 'AQI': return <Wind className="w-5 h-5" />;
      case 'Traffic': return <AlertCircle className="w-5 h-5" />; // Congestion icon
      default: return <AlertCircle className="w-5 h-5" />;
    }
  };

  const getTriggerColor = () => {
    switch (claim.type) {
      case 'Rain': return 'bg-blue-500/10 text-blue-500 border border-blue-500/20';
      case 'AQI': return 'bg-orange-500/10 text-orange-500 border border-orange-500/20';
      case 'Traffic': return 'bg-red-500/10 text-red-500 border border-red-500/20'; // Red for heavy traffic
      default: return 'bg-muted text-muted-foreground border border-border';
    }
  };

  return (
    <Card className="p-5 bg-card backdrop-blur-xl border border-border rounded-[1.5rem] hover:bg-card/80 transition-all shadow-sm group">
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-4">
          <div className={cn('w-12 h-12 rounded-[14px] flex items-center justify-center shadow-inner', getTriggerColor())}>
            {getTriggerIcon()}
          </div>
          <div>
            <h4 className="font-bold tracking-tight text-[15px] mb-0.5">{claim.type} Disruption</h4>
            <p className="text-[13px] font-semibold text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider">
               <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50" />
               Auto-Triggered
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xl font-black text-foreground tracking-tight">+₹{claim.amount}</p>
          <span className="text-[10px] font-bold text-accent tracking-widest uppercase mt-1 block">Settled</span>
        </div>
      </div>

      <div className="mb-5 bg-muted/30 rounded-2xl border border-border p-4">
        <p className="text-[13px] font-medium text-foreground tracking-wide mb-4">
          <span className="font-bold">Reason:</span> Claim auto-triggered due to {claim.type.toLowerCase()} disruption event verified by Kavach-AI Oracle telemetry.
        </p>
        
        {/* Visual Timeline Pipeline */}
        <div className="relative flex justify-between items-center px-2">
          <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-0.5 bg-accent/20"></div>
          
          <div className="relative z-10 flex flex-col items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-accent text-accent-foreground flex items-center justify-center border-[3px] border-background">
               <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
            <span className="text-[10px] font-bold tracking-widest uppercase text-accent">Triggered</span>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-accent text-accent-foreground flex items-center justify-center border-[3px] border-background">
               <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
            <span className="text-[10px] font-bold tracking-widest uppercase text-accent">Verified</span>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-accent text-accent-foreground flex items-center justify-center border-[3px] border-background">
               <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
            <span className="text-[10px] font-bold tracking-widest uppercase text-accent">Paid</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <span className="text-xs font-bold text-foreground/80 tracking-wide uppercase">Zone: {claim.zone}</span>
        <span className="text-[11px] font-bold text-muted-foreground tracking-widest uppercase">
          {new Date(claim.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      </div>
    </Card>
  );
}

