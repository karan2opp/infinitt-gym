import type { Timestamp } from 'firebase/firestore'
import type { Membership } from '../types'

export const formatDate = (ts: Timestamp | null | undefined) =>
  ts ? ts.toDate().toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

export const isActive = (m: Membership) => m.status === 'active' && m.endDate.toMillis() > Date.now()

export const formatPrice = (n: number) => `₹${n.toLocaleString('en-IN')}`

// 30 -> "month", 90 -> "quarter", 365 -> "year", anything else -> "45 days"
export function durationLabel(days: number) {
  const named: Record<number, string> = { 30: 'month', 90: 'quarter', 180: '6 months', 365: 'year' }
  return named[days] ?? `${days} days`
}
