import { DAYS, type Day } from '../types'

// Firestore can't sort by "day name, then time" with one field, and two orderBy fields would need a
// composite index. A single number (day index * minutes-per-day + minutes into the day) sorts a week
// chronologically, so the admin list can paginate with a plain orderBy('sortKey').
export function timingSortKey(day: Day, startTime: string): number {
  const [h, m] = startTime.split(':').map(Number)
  return DAYS.indexOf(day) * 1440 + h * 60 + m
}
