import { useMemo } from 'react'
import type { Timing } from '../types'
import { useCollection } from './useCollection'

/** The sessions assigned to one trainer, in week order. Admins manage them (Admin -> Timings). */
export function useTrainerSessions(trainerId: string | null) {
  const { data, loading, error } = useCollection<Timing>('timings', 'trainerId', trainerId)
  // a trainer has a handful of sessions, so sorting here avoids needing a composite index
  const sessions = useMemo(() => [...data].sort((a, b) => a.sortKey - b.sortKey), [data])
  return { sessions, loading, error }
}
