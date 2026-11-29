import { DAYS, type Day, type Timing } from '../types'

const MINUTES_PER_DAY = 1440

/** The current moment on the same scale as `Timing.sortKey` (see lib/timings.ts): day index * 1440 + minutes. */
export function weekPosition(now = new Date()) {
  const dayIndex = (now.getDay() + 6) % 7 // JS has Sunday = 0, our week starts on Monday
  return dayIndex * MINUTES_PER_DAY + now.getHours() * 60 + now.getMinutes()
}

export const todayName = (now = new Date()): Day => DAYS[(now.getDay() + 6) % 7]

/** The next session that starts after `now`, wrapping around to next week. */
export function nextSession(sessions: Timing[], now = new Date()) {
  const here = weekPosition(now)
  return sessions.find((s) => s.sortKey > here) ?? sessions[0]
}

export function groupByDay(sessions: Timing[]) {
  return DAYS.map((day) => ({ day, sessions: sessions.filter((s) => s.day === day) }))
}

/** "1 h", "45 min", "1 h 30 min" for a session's length. */
export function sessionLength(s: Pick<Timing, 'startTime' | 'endTime'>) {
  const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
  const total = mins(s.endTime) - mins(s.startTime)
  const h = Math.floor(total / 60)
  const m = total % 60
  return [h ? `${h} h` : '', m ? `${m} min` : ''].filter(Boolean).join(' ') || '—'
}
