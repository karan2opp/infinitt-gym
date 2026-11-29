import { doc, onSnapshot } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db } from '../lib/firebase'
import type { Trainer } from '../types'

type State = { id: string; trainer: Trainer | null; error: string | null }

/** Live trainers/{id} record. `loading` stays true until the first snapshot for that id arrives. */
export function useTrainerDoc(trainerId: string | null) {
  const [state, setState] = useState<State | null>(null)

  useEffect(() => {
    if (!trainerId) return
    return onSnapshot(
      doc(db, 'trainers', trainerId),
      (snap) =>
        setState({ id: trainerId, trainer: snap.exists() ? ({ id: snap.id, ...snap.data() } as Trainer) : null, error: null }),
      (err) => setState({ id: trainerId, trainer: null, error: err.message }),
    )
  }, [trainerId])

  const current = trainerId !== null && state?.id === trainerId ? state : null
  return { trainer: current?.trainer ?? null, error: current?.error ?? null, loading: trainerId !== null && current === null }
}
