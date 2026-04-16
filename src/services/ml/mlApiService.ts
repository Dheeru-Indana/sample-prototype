// ─── ML API Service ──────────────────────────────────────
// All calls are routed through the Vite dev-server proxy:
//   /ml/*    → http://localhost:5001/ml/*
//   /health  → http://localhost:5001/health
// This avoids CORS issues since the browser sees same-origin requests.

export const mlFetch = async (
  endpoint: string,
  body: object,
  timeoutMs = 8000
): Promise<any> => {
  const controller = new AbortController()
  const timer = setTimeout(
    () => controller.abort(), timeoutMs
  )
  try {
    const res = await fetch(
      `/ml${endpoint}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      }
    )
    clearTimeout(timer)
    if (!res.ok) return null
    return await res.json()
  } catch {
    clearTimeout(timer)
    return null
  }
}

export const checkMlStatus = async (): Promise<boolean> => {
  try {
    const res = await fetch(
      `/health`,
      { method: 'GET' }
    )
    const data = await res.json()
    return data.status === 'ok'
  } catch {
    return false
  }
}

export const getPremiumPrediction = async (
  profile: any,
  cityTier: string,
  month: number,
  dcsOutput: any
) => {
  return await mlFetch('/premium/predict', {
    city_tier: cityTier,
    platform_type: profile?.platform_type || 'Delivery Partner',
    month_of_year: month,
    shield_score: profile?.shield_score || 75,
    daily_earnings: (profile?.weekly_earnings || 4000) / 7,
    weekly_earnings: profile?.weekly_earnings || 4000,
    is_monsoon: [6,7,8,9].includes(month) ? 1 : 0,
    is_heat_season: [4,5].includes(month) ? 1 : 0,
    is_holiday_period: 0
  });
}
