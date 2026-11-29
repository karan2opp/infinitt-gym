import { collection, doc, writeBatch } from 'firebase/firestore'
import { db } from './firebase'
import { timingSortKey } from './timings'
import type { Day, Plan, Trainer } from '../types'

type Seed<T> = Omit<T, 'id'>

const trainers: Seed<Trainer>[] = [
  { name: 'Arjun Mehta', speciality: 'Strength & Conditioning', bio: '10 years coaching powerlifting and hypertrophy.', photoUrl: '' },
  { name: 'Priya Nair', speciality: 'Yoga & Mobility', bio: 'RYT-500 certified. Focus on flexibility and recovery.', photoUrl: '' },
  { name: 'Rohan Singh', speciality: 'HIIT & Cardio', bio: 'Former athlete who builds high-energy fat-burning sessions.', photoUrl: '' },
  { name: 'Karan Malhotra', speciality: 'Boxing', bio: 'Amateur boxing champion teaching technique and discipline.', photoUrl: '' },
]

const plans: Seed<Plan>[] = [
  {
    name: 'Basic',
    description: 'Get started with essential access.',
    price: 1499,
    durationDays: 30,
    features: ['Gym access', '1 workout plan', 'Basic support'],
  },
  {
    name: 'Pro',
    description: 'For consistent progress and results.',
    price: 2499,
    durationDays: 30,
    popular: true,
    features: ['Gym access', 'Group classes', 'Personalized workout plan', 'Trainer support'],
  },
  {
    name: 'Elite',
    description: 'Complete fitness support for serious goals.',
    price: 3999,
    durationDays: 30,
    features: ['All Pro features', '1-on-1 personal trainer', 'Diet & nutrition plan', 'Body progress tracking'],
  },
]

// [trainer index, title, day, start, end]
const sessions: [number, string, Day, string, string][] = [
  [0, 'Strength Training', 'Monday', '07:00', '08:00'],
  [2, 'HIIT & Cardio', 'Monday', '18:00', '19:00'],
  [1, 'Yoga & Mobility', 'Tuesday', '07:00', '08:00'],
  [3, 'Boxing', 'Wednesday', '18:30', '19:30'],
  [0, 'Strength Training', 'Thursday', '07:00', '08:00'],
  [2, 'HIIT & Cardio', 'Friday', '18:00', '19:00'],
  [1, 'Yoga & Mobility', 'Saturday', '09:00', '10:00'],
  [3, 'Boxing', 'Saturday', '11:00', '12:00'],
]

// Adds demo trainers, plans and sessions in one atomic batch (admin only, per firestore.rules).
export async function seedDemoData() {
  const batch = writeBatch(db)
  const trainerIds = trainers.map((t) => {
    const ref = doc(collection(db, 'trainers'))
    batch.set(ref, t)
    return ref.id
  })
  plans.forEach((p) => batch.set(doc(collection(db, 'plans')), p))
  sessions.forEach(([trainer, title, day, startTime, endTime]) =>
    batch.set(doc(collection(db, 'timings')), {
      trainerId: trainerIds[trainer],
      title,
      day,
      startTime,
      endTime,
      sortKey: timingSortKey(day, startTime),
    }),
  )
  await batch.commit()
}
