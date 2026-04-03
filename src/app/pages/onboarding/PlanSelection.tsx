import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { ArrowLeft, Check, Shield } from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { PLANS, ZONES, TIER_FACTORS } from '../../lib/mock-data';
import { cn } from '../../components/ui/utils';
import { AIPanel } from '../../components/AIPanel';
import { calculateRisk } from '../../services/riskEngine';
import { calculatePremium } from '../../services/pricingEngine';

export default function PlanSelection() {
  const navigate = useNavigate();
  const { userData, setUserData } = useApp();
  const [selectedPlan, setSelectedPlan] = useState(userData?.selectedPlan || 'standard');

  const handleContinue = () => {
    if (userData) {
      setUserData({ ...userData, selectedPlan });
    }
    navigate('/onboarding/payment');
  };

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
            <div className="h-full bg-primary w-3/4 transition-all duration-300"></div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 overflow-auto pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md mx-auto space-y-6"
        >
          {/* Title */}
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-semibold">Choose Your Plan</h2>
            <p className="text-muted-foreground">
              Select the coverage that works best for you
            </p>
          </div>

          {/* Plans */}
          <div className="space-y-4">
            {PLANS.map((plan) => {
              // Calculate Premium dynamically using AI Engines
              const cityZones = userData?.city ? ZONES[userData.city as keyof typeof ZONES] || [] : [];
              const zoneData: any = cityZones.find(z => z.id === userData?.zone);
              
              const floodRisk = zoneData?.zoneFloodRiskScore || 0.5;
              const aqiRisk = zoneData?.zoneAqiRiskScore || 0.5;
              const actualAqi = aqiRisk * 500;

              const riskResult = calculateRisk({
                zoneId: userData?.zone || 'ZONE',
                rainfall: 10,
                aqi: actualAqi,
                heatIndex: 4,
                floodRiskScore: floodRisk,
                trafficDensity: 0.6,
                orderDropRate: 5
              });

              const pricingResult = calculatePremium({
                basePrice: plan.price,
                riskScore: riskResult.riskScore,
                floodRiskScore: floodRisk,
                aqiAvg: actualAqi,
                disruptionHistory: 'LOW'
              });

              const tierData = TIER_FACTORS[userData?.cityTier || 3] || TIER_FACTORS[3];
              const tierFactor = tierData.factor;
              
              // Cap coverage/payout based on tier
              const adjustedCoverage = Math.round(plan.coverage * tierFactor);
              const adjustedMaxPayout = Math.min(plan.maxPayout, tierData.maxPayout);

              return (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  calculatedPremium={pricingResult.premium}
                  adjustedCoverage={adjustedCoverage}
                  adjustedMaxPayout={adjustedMaxPayout}
                  breakdown={pricingResult.breakdown}
                  isSelected={selectedPlan === plan.id}
                  onClick={() => setSelectedPlan(plan.id)}
                />
              );
            })}
          </div>

          {/* AI Pricing Info */}
          <AIPanel title="AI Pricing Engine">
            {PLANS.find(p => p.id === selectedPlan) 
              ? `Dynamic premium applied. We actively monitor risk in your Tier ${userData?.cityTier || 3} zone. Based on hyper-local data (Flood Risk, AQI, Traffic), our engine has automatically optimized your final premium to guarantee fair coverage.`
              : `We actively monitor risk in Tier ${userData?.cityTier || 3} zones and dynamically adjust pricing.`}
          </AIPanel>
        </motion.div>
      </div>

      {/* Fixed Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-card border-t border-border">
        <div className="max-w-md mx-auto">
          <Button
            onClick={handleContinue}
            size="lg"
            className="w-full h-14"
          >
            Continue to Payment
          </Button>
        </div>
      </div>
    </div>
  );
}

function PlanCard({
  plan,
  calculatedPremium,
  adjustedCoverage,
  adjustedMaxPayout,
  breakdown,
  isSelected,
  onClick,
}: {
  plan: typeof PLANS[0];
  calculatedPremium: number;
  adjustedCoverage: number;
  adjustedMaxPayout: number;
  breakdown: { basePrice: number; factors: { rule: string; amount: number; type: 'increase' | 'discount' }[] };
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <Card
      onClick={onClick}
      className={cn(
        'p-6 cursor-pointer transition-all relative',
        isSelected
          ? 'border-primary border-2 bg-primary/5'
          : 'border-border hover:border-primary/50'
      )}
    >
      {plan.recommended && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <div className="bg-accent text-accent-foreground px-3 py-1 rounded-full text-xs font-semibold">
            Recommended
          </div>
        </div>
      )}

      {isSelected && (
        <div className="absolute top-4 right-4">
          <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
            <Check className="w-4 h-4 text-primary-foreground" />
          </div>
        </div>
      )}

      <div className="space-y-4">
        {/* Plan Header */}
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{plan.name}</h3>
            <p className="text-sm text-muted-foreground">{plan.description}</p>
          </div>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold">₹{calculatedPremium}</span>
          <span className="text-muted-foreground">/week</span>
          {calculatedPremium !== plan.price && (
            <span className="text-xs line-through text-muted-foreground ml-2">₹{plan.price}</span>
          )}
        </div>

        {/* Factors Breakdown (Visible when selected) */}
        {isSelected && (
          <div className="bg-background rounded-lg p-3 text-xs space-y-1.5 mb-2 border border-border">
            <p className="font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Premium Transparency</p>
            <div className="flex justify-between pb-1">
              <span>Base Coverage</span><span>₹{breakdown.basePrice}</span>
            </div>
            {breakdown.factors.map((factor, i) => (
               <div key={i} className={cn("flex justify-between font-medium", factor.type === 'increase' ? "text-destructive" : "text-accent")}>
                 <span>due to {factor.rule.toLowerCase()}</span>
                 <span>{factor.type === 'increase' ? '+' : '-'}₹{factor.amount}</span>
               </div>
            ))}
            <div className="flex justify-between border-t border-border mt-2 pt-2 font-bold text-foreground">
              <span>Final Weekly Premium</span><span>₹{calculatedPremium}</span>
            </div>
          </div>
        )}

        {/* Features */}
        <div className="space-y-2">
          <FeatureItem text={`Weekly coverage: ₹${adjustedCoverage.toLocaleString('en-IN')}`} />
          <FeatureItem text={`Max payout per event: ₹${adjustedMaxPayout.toLocaleString('en-IN')}`} />
          <FeatureItem text={`Triggers: ${plan.triggers.join(', ')}`} />
        </div>
      </div>
    </Card>
  );
}

function FeatureItem({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2">
      <Check className="w-4 h-4 text-accent flex-shrink-0" />
      <span className="text-sm">{text}</span>
    </div>
  );
}

