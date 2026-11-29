import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db } from '../lib/firebase'

type State<T> = { data: T[]; loading: boolean; error: string | null }

/**
 * Live-subscribes to a Firestore collection.
 * Pass `whereField` + `whereValue` to filter with `==`. While `whereValue` is
 * null/undefined (e.g. user not loaded yet) the subscription stays off.
 */
export function useCollection<T extends { id: string }>(
  name: string,
  whereField?: string,
  whereValue?: string | null,
) {
  const filtered = whereField !== undefined
  const enabled = !filtered || (whereValue !== null && whereValue !== undefined)
  const [state, setState] = useState<State<T>>({ data: [], loading: true, error: null })

  useEffect(() => {
    if (!enabled) return
    const ref = collection(db, name)
    const q = filtered ? query(ref, where(whereField, '==', whereValue)) : ref
    return onSnapshot(
      q,
      (snap) =>
        setState({
          data: snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T),
          loading: false,
          error: null,
        }),
      (err) => setState((s) => ({ ...s, loading: false, error: err.message })),
    )
  }, [name, filtered, whereField, whereValue, enabled])

  return enabled ? state : { data: [] as T[], loading: false, error: null }
}
