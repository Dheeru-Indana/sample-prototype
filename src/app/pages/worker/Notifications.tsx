import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { ArrowLeft, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { motion } from 'motion/react';
import { MOCK_NOTIFICATIONS } from '../../lib/mock-data';

export default function Notifications() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background pb-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary to-primary/80 text-white p-6 pb-8 rounded-b-3xl">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="text-white hover:bg-white/10 rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-semibold">Notifications</h1>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4 -mt-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-3"
        >
          {MOCK_NOTIFICATIONS.map((notification, index) => (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <NotificationCard notification={notification} />
            </motion.div>
          ))}
        </motion.div>

        {/* Info */}
        <Card className="p-4 bg-muted/50">
          <p className="text-sm text-center">
            💬 You'll also receive these notifications on WhatsApp
          </p>
        </Card>
      </div>
    </div>
  );
}

function NotificationCard({ notification }: { notification: typeof MOCK_NOTIFICATIONS[0] }) {
  const getIcon = () => {
    switch (notification.type) {
      case 'payout':
        return <CheckCircle2 className="w-5 h-5 text-accent" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-warning" />;
      case 'info':
        return <Info className="w-5 h-5 text-primary" />;
    }
  };

  const getBgColor = () => {
    switch (notification.type) {
      case 'payout':
        return 'bg-accent/5 border-accent/20';
      case 'warning':
        return 'bg-warning/5 border-warning/20';
      case 'info':
        return 'bg-primary/5 border-primary/20';
    }
  };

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
    <Card className={`p-5 ${getBgColor()}`}>
      <div className="flex gap-4">
        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-background/50 flex items-center justify-center">
          {getIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm leading-relaxed">{notification.message}</p>
          <p className="text-xs text-muted-foreground mt-2">{formatTime()}</p>
        </div>
      </div>
    </Card>
  );
}
