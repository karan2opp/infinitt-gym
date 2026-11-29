import {
  collection,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  where,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import { useEffect, useRef, useState } from 'react'
import { db } from '../lib/firebase'

export const PAGE_SIZES = [10, 25, 50] as const

type Result<T> = { key: string; rows: T[]; hasNext: boolean; error: string | null }

type Options = {
  direction?: 'asc' | 'desc'
  /** Selectable page sizes; the first one is the initial size. */
  pageSizes?: readonly number[]
  /** `field == value`. While value is null/undefined (e.g. user not loaded) nothing is fetched. */
  filter?: { field: string; value: string | null | undefined }
  /** Fetch the total with a count query (default true). */
  count?: boolean
}

/**
 * Server-side cursor pagination for a Firestore collection.
 *
 * Each page is its own query (`orderBy` + `startAfter(lastDocOfPreviousPage)` + `limit`), so only the
 * visible rows are ever read. We ask for pageSize + 1 docs: the extra one tells us whether a next page
 * exists without a second request. Firestore has no offsets, so we remember the cursor for every page
 * we have visited, which is what makes "Previous" possible.
 *
 * Notes:
 *  - Docs missing `orderField` are not returned by Firestore, so it must be set on every document.
 *  - A `filter` combined with ordering on another field needs a composite index (firestore.indexes.json).
 *  - Reads are one-off, not live: call `refresh()` after writing.
 */
export function usePagedCollection<T extends { id: string }>(
  name: string,
  orderField: string,
  { direction = 'desc', pageSizes = PAGE_SIZES, filter, count = true }: Options = {},
) {
  const filterField = filter?.field
  const filterValue = filter?.value ?? null
  const enabled = !filter || filterValue !== null

  const [pageIndex, setPageIndex] = useState(0)
  const [pageSize, setPageSizeState] = useState<number>(pageSizes[0])
  const [reload, setReload] = useState(0)
  const [total, setTotal] = useState<number | null>(null)
  const [result, setResult] = useState<Result<T> | null>(null)
  // cursors[i] = the doc to start after when loading page i (page 0 starts at the beginning)
  const cursors = useRef<(QueryDocumentSnapshot | null)[]>([null])

  const key = `${filterValue}:${pageIndex}:${pageSize}:${reload}`

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    const cursor = cursors.current[pageIndex]
    const q = query(
      collection(db, name),
      ...(filterField && filterValue !== null ? [where(filterField, '==', filterValue)] : []),
      orderBy(orderField, direction),
      ...(cursor ? [startAfter(cursor)] : []),
      limit(pageSize + 1),
    )

    getDocs(q)
      .then((snap) => {
        if (cancelled) return
        const pageDocs = snap.docs.slice(0, pageSize)
        if (pageDocs.length === 0 && pageIndex > 0) {
          setPageIndex(pageIndex - 1) // e.g. the last row of this page was just deleted
          return
        }
        cursors.current[pageIndex + 1] = pageDocs[pageDocs.length - 1] ?? null
        setResult({
          key,
          rows: pageDocs.map((d) => ({ id: d.id, ...d.data() }) as T),
          hasNext: snap.docs.length > pageSize,
          error: null,
        })
      })
      .catch((err: Error) => {
        if (!cancelled) setResult({ key, rows: [], hasNext: false, error: err.message })
      })

    return () => {
      cancelled = true
    }
  }, [enabled, name, orderField, direction, filterField, filterValue, pageIndex, pageSize, key])

  // Total count: a single aggregate query, billed as 1 read per 1000 index entries.
  useEffect(() => {
    if (!count || !enabled) return
    let cancelled = false
    const base = collection(db, name)
    const q = filterField && filterValue !== null ? query(base, where(filterField, '==', filterValue)) : base
    getCountFromServer(q)
      .then((snap) => !cancelled && setTotal(snap.data().count))
      .catch(() => !cancelled && setTotal(null))
    return () => {
      cancelled = true
    }
  }, [count, enabled, name, filterField, filterValue, reload])

  const loading = enabled && result?.key !== key
  const rows = enabled ? (result?.rows ?? []) : [] // previous page stays visible while the next one loads
  const hasNext = !loading && (result?.hasNext ?? false)
  const hasPrev = pageIndex > 0

  const next = () => setPageIndex((i) => i + 1)
  const prev = () => setPageIndex((i) => Math.max(0, i - 1))
  const setPageSize = (size: number) => {
    cursors.current = [null] // cursors from the old page size no longer line up
    setPageIndex(0)
    setPageSizeState(size)
  }

  return {
    rows,
    error: enabled ? (result?.error ?? null) : null,
    loading,
    refresh: () => setReload((r) => r + 1),
    /** Spread into <Pagination {...x.pagination} /> */
    pagination: {
      page: pageIndex + 1,
      pageSize,
      sizes: pageSizes,
      count: rows.length,
      total,
      hasPrev,
      hasNext,
      loading,
      onPrev: prev,
      onNext: next,
      onPageSize: setPageSize,
    },
  }
}
