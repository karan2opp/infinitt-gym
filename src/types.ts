import type { Timestamp } from 'firebase/firestore'

export const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const

export type Day = (typeof DAYS)[number]
export type Role = 'admin' | 'member'

// `type` aliases (not interfaces) so they are assignable to Firestore's DocumentData.
export type AppUser = {
  uid: string
  name: string
  email: string
  role: Role
  joinedAt: Timestamp
}

export type Trainer = {
  id: string
  name: string
  speciality: string
  bio: string
  photoUrl: string
}

export type Plan = {
  id: string
  name: string
  price: number
  durationDays: number
  description?: string
  popular?: boolean
  features: string[]
}

export type Timing = {
  id: string
  trainerId: string
  title: string
  day: Day
  startTime: string // "HH:mm"
  endTime: string // "HH:mm"
  sortKey: number // see lib/timings.ts; lets the admin list paginate in week order
}

export type Membership = {
  id: string
  userId: string
  planId: string
  planName: string // denormalised so the dashboard needs no join
  startDate: Timestamp
  endDate: Timestamp
  status: 'active' | 'cancelled'
  // set when the plan was paid for through Razorpay
  orderId?: string
  paymentId?: string
  amount?: number
}
