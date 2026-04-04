import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { ArrowLeft, CheckCircle2, AlertTriangle, Info, BellRing, BellOff } from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import type { AppNotification } from '../../context/AppContext';

export default function Notifications() {
  const navigate = useNavigate();
  const { notifications } = useApp();

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="min-h-screen bg-background pb-20 overflow-x-hidden font-sans selection:bg-primary/20">
      <div className="absolute inset-0 bg-primary/5 pattern-dots pattern-primary/10 pattern-size-4 z-0 pointer-events-none opacity-50" />
      {/* Background Ambience */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
      </div>

      {/* Header Profile Section */}
      <div className="bg-card/90 border-b border-border shadow-sm relative z-10 backdrop-blur-md">
        <div className="p-6 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="rounded-full hover:bg-muted bg-secondary/30 backdrop-blur-sm shadow-sm"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </Button>
          <div className="flex flex-1 items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Notifications</h1>
              <p className="text-sm text-muted-foreground">Activity & alerts</p>
            </div>
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center relative">
               <BellRing className="w-5 h-5 text-primary" />
               <div className="absolute top-[8px] right-[8px] w-2 h-2 bg-accent rounded-full border border-card" />
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4 relative z-10">
        <motion.div
          variants={containerVariants as any}
          initial="hidden"
          animate="show"
          className="space-y-4"
        >
          {notifications.length > 0 ? notifications.map((notification) => (
            <motion.div key={notification.id} variants={itemVariants as any}>
              <NotificationCard notification={notification} />
            </motion.div>
          )) : (
            <div className="p-12 border border-dashed border-border rounded-3xl flex flex-col items-center justify-center text-center">
               <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-4 text-muted-foreground/50">
                  <BellOff className="w-8 h-8" />
               </div>
               <h3 className="font-semibold text-lg text-foreground mb-1">All Caught Up</h3>
               <p className="text-sm text-muted-foreground">You have no active alerts or notifications right now.</p>
            </div>
          )}
        </motion.div>

        {/* Info Box */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }} 
          className="mt-6 p-4 rounded-2xl bg-card border border-border shadow-sm flex gap-3 text-muted-foreground"
        >
          <Info className="w-5 h-5 text-muted-foreground/60 flex-shrink-0" />
          <p className="text-sm leading-relaxed">
            Important alerts are also delivered directly to your registered WhatsApp number instantly.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

function NotificationCard({ notification }: { notification: AppNotification }) {
  const getIconAndColor = () => {
    switch (notification.type) {
      case 'Payout Failure':
        return { icon: <AlertTriangle className="w-5 h-5 text-destructive" />, bg: 'bg-destructive/10 border-destructive/20' };
      case 'Fraud Review':
        return { icon: <AlertTriangle className="w-5 h-5 text-warning" />, bg: 'bg-warning/10 border-warning/20' };
      case 'AQI Hazard':
      case 'info':
      default:
        return { icon: <Info className="w-5 h-5 text-primary" />, bg: 'bg-primary/10 border-primary/20' };
    }
  };

  const style = getIconAndColor();

  const formatTime = () => {
    const date = new Date(notification.timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <div className="p-5 rounded-[1.5rem] bg-card/80 backdrop-blur-sm border border-border shadow-sm hover:shadow-md hover:bg-card transition-all cursor-default">
      <div className="flex gap-4">
        <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center border ${style.bg}`}>
          {style.icon}
        </div>
        <div className="flex-1 min-w-0 pt-0.5">
          <p className="text-[15px] font-medium leading-snug text-foreground/90">{notification.message}</p>
          <p className="text-xs text-muted-foreground mt-2 font-medium tracking-wide uppercase">{formatTime()}</p>
        </div>
      </div>
    </div>
  );
}

