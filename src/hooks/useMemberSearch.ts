import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db } from '../lib/firebase'
import type { AppUser } from '../types'

export type Member = AppUser & { id: string }

const LIMIT = 10
const DEBOUNCE_MS = 300

type Result = { term: string; rows: Member[]; capped: boolean; error: string | null }

/**
 * Searches members by the START of their name or email, in Firestore, returning at most LIMIT rows.
 *
 * Firestore only does case-sensitive prefix matching (`field >= x AND field <= x + ""`), so each term is tried
 * as typed, Capitalised and lower-case, on both name and email; the answers are merged. That needs the
 * (role, name) and (role, email) indexes in firestore.indexes.json. `capped` says a query hit the limit, i.e. there may
 * be more matches than shown.
 */
export function useMemberSearch(rawTerm: string) {
  const term = rawTerm.trim()
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    if (!term) return
    let cancelled = false
    const timer = setTimeout(() => {
      const variants = [...new Set([term, term.charAt(0).toUpperCase() + term.slice(1).toLowerCase(), term.toLowerCase()])]
      const queries = (['name', 'email'] as const).flatMap((field) =>
        variants.map((v) =>
          getDocs(
            query(
              collection(db, 'users'),
              where('role', '==', 'member'),
              where(field, '>=', v),
              where(field, '<=', v + ''),
              orderBy(field),
              limit(LIMIT),
            ),
          ),
        ),
      )
      Promise.all(queries)
        .then((snaps) => {
          if (cancelled) return
          const byId = new Map<string, Member>()
          for (const snap of snaps) for (const d of snap.docs) byId.set(d.id, { id: d.id, ...d.data() } as Member)
          const all = [...byId.values()].sort((a, b) => a.name.localeCompare(b.name))
          setResult({
            term,
            rows: all.slice(0, LIMIT),
            capped: all.length > LIMIT || snaps.some((s) => s.size === LIMIT),
            error: null,
          })
        })
        .catch((err: Error) => !cancelled && setResult({ term, rows: [], capped: false, error: err.message }))
    }, DEBOUNCE_MS)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [term])

  const current = term !== '' && result?.term === term ? result : null
  return {
    searching: term !== '',
    loading: term !== '' && current === null,
    rows: current?.rows ?? [],
    capped: current?.capped ?? false,
    error: current?.error ?? null,
  }
}
