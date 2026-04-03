export interface PricingInput {
  basePrice: number;
  riskScore: number; // 0.0 to 1.0 (from riskEngine)
  floodRiskScore: number;
  aqiAvg: number;
  disruptionHistory: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface PricingOutput {
  premium: number;
  breakdown: {
    basePrice: number;
    riskAdjustment: number;
    discounts: {
      rule: string;
      amount: number;
    }[];
  };
  explanation: string;
}

export function calculatePremium(input: PricingInput): PricingOutput {
  const MINIMUM_PREMIUM = 30;

  // BASE FORMULA: premium = base_price * (1 + risk_score * 0.5)
  const riskAdjustmentRatio = input.riskScore * 0.5;
  let riskAdjustmentValue = input.basePrice * riskAdjustmentRatio;
  
  let intermediatePremium = input.basePrice + riskAdjustmentValue;

  const discounts = [];
  let totalDiscounts = 0;

  // HYPER-LOCAL DISCOUNTS
  if (input.floodRiskScore < 0.2) {
    discounts.push({ rule: 'Low Flood Risk', amount: 2 });
    totalDiscounts += 2;
  }

  if (input.aqiAvg < 100) {
    discounts.push({ rule: 'Clean Air Index', amount: 1 });
    totalDiscounts += 1;
  }

  if (input.disruptionHistory === 'LOW') {
    discounts.push({ rule: 'Clean Delivery History', amount: 2 });
    totalDiscounts += 2;
  }

  // Calculate final premium ensuring threshold
  let finalPremium = intermediatePremium - totalDiscounts;
  if (finalPremium < MINIMUM_PREMIUM) {
    finalPremium = MINIMUM_PREMIUM;
  }

  // Generate an explanation string
  const activeDiscounts = discounts.map(d => d.rule.toLowerCase());
  let explanation = '';
  
  if (activeDiscounts.length > 0) {
    if (activeDiscounts.length === 1) {
      explanation = `Your premium is lower due to ${activeDiscounts[0]}.`;
    } else {
      const last = activeDiscounts.pop();
      explanation = `Your premium is lower due to ${activeDiscounts.join(', ')} and ${last}.`;
    }
  } else {
    explanation = "Your premium reflects standard base pricing adjusted real-time for current zone risk.";
  }

  return {
    premium: Math.round(finalPremium),
    breakdown: {
      basePrice: input.basePrice,
      riskAdjustment: Math.round(riskAdjustmentValue),
      discounts,
    },
    explanation,
  };
}
