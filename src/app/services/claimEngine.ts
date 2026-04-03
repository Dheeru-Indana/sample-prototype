import { TriggerEvent } from './triggerEngine';

export interface ClaimPolicyData {
  policyId: string;
  status: string;
  coverage: number; // Max coverage payout defined in plan
  weeklyCap: number; // Maximum limit
}

export interface ClaimOutput {
  status: 'APPROVED' | 'FLAGGED' | 'REJECTED';
  payoutAmount: number;
  fraudScore: number;
  fraudPassed: boolean;
  explanation: string;
}

export function processZeroTouchClaim(
  trigger: TriggerEvent,
  policy: ClaimPolicyData,
  declaredDailyIncome: number,
  disruptionHours: number
): ClaimOutput {
  // 1. Validate Eligibility
  if (policy.status !== 'active') {
    return {
      status: 'REJECTED',
      payoutAmount: 0,
      fraudScore: 0,
      fraudPassed: false,
      explanation: "Policy was not active at the time of the event."
    };
  }

  // 2. Fraud Check (Simulated)
  // fraud_score = random + heuristics
  const baseFraudRandom = Math.random() * 0.4; // 0.0 to 0.4
  let finalFraudScore = baseFraudRandom;

  // Hardcode heuristics matching demo scenarios if triggered from Admin, but for normally let's just use random.
  // We'll threshold at 0.5. Anything above is flagged for manual review.
  const FRAUD_THRESHOLD = 0.5;

  const fraudPassed = finalFraudScore < FRAUD_THRESHOLD;

  if (!fraudPassed) {
    return {
      status: 'FLAGGED',
      payoutAmount: 0,
      fraudScore: finalFraudScore,
      fraudPassed: false,
      explanation: "Anomaly detected in telemetry data. Route to manual review."
    };
  }

  // 3. Calculate Payout
  // payout = min(declared_daily_income * disruption_hours, weekly_cap)
  // To avoid exploiting, we ensure it doesn't exceed policy max coverage.
  let amount = declaredDailyIncome * disruptionHours;
  amount = Math.min(amount, policy.weeklyCap);
  amount = Math.min(amount, policy.coverage);

  return {
    status: 'APPROVED',
    payoutAmount: Math.round(amount),
    fraudScore: finalFraudScore,
    fraudPassed: true,
    explanation: `Zero-touch trigger approved via ${trigger.triggerType} oracle cascade. Directing ₹${Math.round(amount)} to worker UPI.`
  };
}
