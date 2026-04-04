import { useState, useEffect, useCallback, useRef } from 'react'
import { computeDcs, DcsOutput } from '../services/dcs/dcsEngine'
import { generateLiveSignals } from '../services/dcs/dcsSignalSimulator'
import { createNotification } from '../services/notifications/notificationService'

export const useDcs = (
  cityTier: string,
  userId?: string,
  intervalMs: number = 30000
) => {
  const [dcsOutput, setDcsOutput] = useState<DcsOutput | null>(null)
  const [loading, setLoading] = useState(true)
  const prevDcsRef = useRef<number>(0)

  const refresh = useCallback(() => {
    const month = new Date().getMonth() + 1
    const signals = generateLiveSignals(cityTier, month)
    const output = computeDcs(signals)
    setDcsOutput(output)

    if (userId && prevDcsRef.current < 70 && output.currentDcs >= 70) {
      createNotification(
        userId, 
        'dcs_alert', 
        'DCS Alert — Trigger Zone', 
        `Your zone DCS has crossed 70 (current: ${output.currentDcs}). A disruption event is being processed for your policy.`
      );
    }
    
    prevDcsRef.current = output.currentDcs;
    setLoading(false)
  }, [cityTier, userId])

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, intervalMs)
    return () => clearInterval(interval)
  }, [refresh, intervalMs])

  return { dcsOutput, loading, refresh }
};
