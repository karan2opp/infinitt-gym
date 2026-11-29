import { collection, getDocs, limit, orderBy, query, where, type QueryConstraint } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db } from '../lib/firebase'

const LIMIT = 10
const DEBOUNCE_MS = 300

type Result<T> = { key: string; rows: T[]; capped: boolean; error: string | null }

type Options = {
  /** Only documents where `field == value`, e.g. role == "member". Needs a composite index with each search field. */
  equals?: { field: string; value: string }
}

/**
 * Searches a collection by the START of one or more string fields, in Firestore, returning at most LIMIT rows.
 *
 * Firestore only does case-sensitive prefix matching (`field >= x AND field <= x + ""`), so each term is tried
 * as typed, Capitalised, lower-case and UPPER-case, on every field; the answers are merged and sorted by the first field.
 * `capped` says a query hit the limit, i.e. there may be more matches than shown. Results are one-off reads:
 * call `refresh()` after a write.
 */
export function usePrefixSearch<T extends { id: string }>(
  collectionName: string,
  rawTerm: string,
  fields: readonly string[],
  { equals }: Options = {},
) {
  const term = rawTerm.trim()
  const [reload, setReload] = useState(0)
  const [result, setResult] = useState<Result<T> | null>(null)
  const key = `${term}|${reload}`
  const equalsField = equals?.field
  const equalsValue = equals?.value
  const fieldsKey = fields.join(',')

  useEffect(() => {
    if (!term) return
    let cancelled = false
    const timer = setTimeout(() => {
      const variants = [
        ...new Set([term, term.charAt(0).toUpperCase() + term.slice(1).toLowerCase(), term.toLowerCase(), term.toUpperCase()]),
      ]
      const queries = fieldsKey.split(',').flatMap((field) =>
        variants.map((v) => {
          const constraints: QueryConstraint[] = []
          if (equalsField) constraints.push(where(equalsField, '==', equalsValue))
          constraints.push(where(field, '>=', v), where(field, '<=', v + ''), orderBy(field), limit(LIMIT))
          return getDocs(query(collection(db, collectionName), ...constraints))
        }),
      )
      const sortField = fieldsKey.split(',')[0]
      Promise.all(queries)
        .then((snaps) => {
          if (cancelled) return
          const byId = new Map<string, T>()
          for (const snap of snaps) for (const d of snap.docs) byId.set(d.id, { id: d.id, ...d.data() } as T)
          const all = [...byId.values()].sort((a, b) =>
            String((a as Record<string, unknown>)[sortField] ?? '').localeCompare(String((b as Record<string, unknown>)[sortField] ?? '')),
          )
          setResult({ key, rows: all.slice(0, LIMIT), capped: all.length > LIMIT || snaps.some((s) => s.size === LIMIT), error: null })
        })
        .catch((err: Error) => !cancelled && setResult({ key, rows: [], capped: false, error: err.message }))
    }, DEBOUNCE_MS)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [term, key, collectionName, fieldsKey, equalsField, equalsValue])

  const current = term !== '' && result?.key === key ? result : null
  return {
    searching: term !== '',
    loading: term !== '' && current === null,
    rows: current?.rows ?? [],
    capped: current?.capped ?? false,
    error: current?.error ?? null,
    refresh: () => setReload((r) => r + 1),
  }
}
