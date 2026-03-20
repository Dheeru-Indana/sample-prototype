import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Shield, TrendingUp, Zap, Clock } from 'lucide-react';
import { motion } from 'motion/react';

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B5FFF] to-[#0849C7] flex flex-col items-center justify-center p-6 text-white">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md w-full text-center space-y-8"
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="flex justify-center"
        >
          <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center">
            <Shield className="w-12 h-12" />
          </div>
        </motion.div>

        {/* Title */}
        <div className="space-y-3">
          <h1 className="text-5xl font-bold tracking-tight">Kavacham</h1>
          <p className="text-xl text-white/90">Income Protection for Gig Workers</p>
        </div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="space-y-4 pt-4"
        >
          <FeatureItem
            icon={<Zap className="w-5 h-5" />}
            text="Instant payouts during rain, poor AQI, or curfews"
          />
          <FeatureItem
            icon={<Clock className="w-5 h-5" />}
            text="No claims needed - automatic detection"
          />
          <FeatureItem
            icon={<TrendingUp className="w-5 h-5" />}
            text="Protect your weekly earnings from disruptions"
          />
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="pt-8 space-y-4"
        >
          <Button
            onClick={() => navigate('/onboarding/phone')}
            size="lg"
            className="w-full bg-white text-[#0B5FFF] hover:bg-white/90 h-14 text-lg"
          >
            Get Started
          </Button>
          
          <Button
            onClick={() => navigate('/dashboard')}
            variant="ghost"
            size="lg"
            className="w-full text-white hover:bg-white/10 h-14"
          >
            I already have an account
          </Button>

          <Button
            onClick={() => navigate('/admin/overview')}
            variant="link"
            className="w-full text-white/70 hover:text-white text-sm"
          >
            Admin Dashboard →
          </Button>
        </motion.div>

        {/* Trust Badge */}
        <p className="text-sm text-white/60 pt-4">
          Trusted by 12,000+ delivery partners across India
        </p>
      </motion.div>
    </div>
  );
}

function FeatureItem({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-start gap-3 text-left">
      <div className="mt-0.5 text-white/90">{icon}</div>
      <p className="text-white/90">{text}</p>
    </div>
  );
}
