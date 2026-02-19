export const uid    = () => Math.random().toString(36).slice(2, 10)
export const today  = () => new Date().toISOString().split('T')[0]

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-US', { month:'short', day:'numeric' }) : '—'

export const getDayName = (d) =>
  new Date(d).toLocaleDateString('en-US', { weekday:'short' })

export const getLastNDays = (n) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (n - 1 - i))
    return d.toISOString().split('T')[0]
  })

export const calcStreak = (sd, date) => {
  const activeDates   = [...new Set([...(sd.active_dates || []), date])]
  const yesterday     = new Date(); yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr  = yesterday.toISOString().split('T')[0]
  const last          = sd.last_active_date
  let current = sd.current_streak || 0

  if (last === date) {
    // already logged today — no change
  } else if (last === yesterdayStr) {
    current = current + 1
  } else {
    current = 1
  }

  return {
    current_streak:   current,
    longest_streak:   Math.max(sd.longest_streak || 0, current),
    last_active_date: date,
    active_dates:     activeDates,
  }
}
