import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { ArrowLeft, User } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { useApp } from '../../context/AppContext';
import { PLATFORMS, CITIES, ZONES } from '../../lib/mock-data';

export default function BasicDetails() {
  const navigate = useNavigate();
  const { setUserData } = useApp();
  
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState('');
  const [city, setCity] = useState('');
  const [zone, setZone] = useState('');
  const [weeklyEarnings, setWeeklyEarnings] = useState('');

  const handleContinue = () => {
    if (!name || !platform || !city || !zone || !weeklyEarnings) {
      toast.error('Please fill all fields');
      return;
    }

    setUserData({
      name,
      phone: '+91 98765 43210',
      platform,
      city,
      zone,
      weeklyEarnings: parseInt(weeklyEarnings),
      selectedPlan: 'standard',
    });

    navigate('/onboarding/sandbox');
  };

  const availableZones = city ? ZONES[city as keyof typeof ZONES] || [] : [];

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
            <div className="h-full bg-primary w-1/4 transition-all duration-300"></div>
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
          {/* Icon */}
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center">
              <User className="w-8 h-8 text-primary" />
            </div>
          </div>

          {/* Title */}
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-semibold">Tell us about yourself</h2>
            <p className="text-muted-foreground">
              Help us customize your coverage
            </p>
          </div>

          {/* Form */}
          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm">Your Name</label>
              <Input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-12 bg-input-background border-0"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm">Platform</label>
              <Select value={platform} onValueChange={setPlatform}>
                <SelectTrigger className="h-12 bg-input-background border-0">
                  <SelectValue placeholder="Select platform" />
                </SelectTrigger>
                <SelectContent>
                  {PLATFORMS.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm">City</label>
              <Select value={city} onValueChange={(value) => {
                setCity(value);
                setZone('');
              }}>
                <SelectTrigger className="h-12 bg-input-background border-0">
                  <SelectValue placeholder="Select city" />
                </SelectTrigger>
                <SelectContent>
                  {CITIES.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {city && (
              <div className="space-y-2">
                <label className="text-sm">Zone</label>
                <Select value={zone} onValueChange={setZone}>
                  <SelectTrigger className="h-12 bg-input-background border-0">
                    <SelectValue placeholder="Select zone" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableZones.map((z) => (
                      <SelectItem key={z.id} value={z.id}>
                        {z.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm">Average Weekly Earnings</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                  ₹
                </span>
                <Input
                  type="text"
                  placeholder="5000"
                  value={weeklyEarnings}
                  onChange={(e) => setWeeklyEarnings(e.target.value.replace(/\D/g, ''))}
                  className="h-12 bg-input-background border-0 pl-8"
                />
              </div>
            </div>
          </div>

          {/* CTA */}
          <Button
            onClick={handleContinue}
            size="lg"
            className="w-full h-14"
          >
            Continue
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
