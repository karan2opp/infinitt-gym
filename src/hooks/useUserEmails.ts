import { collection, documentId, getDocs, query, where } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db } from '../lib/firebase'

// Firestore's `in` operator accepts at most 30 values per query.
const IN_LIMIT = 30

type Result = { key: string; emails: Map<string, string>; error: string | null }

/**
 * Login emails for the given user ids, read from users/{uid} (admins only, per firestore.rules).
 * Emails are deliberately not stored on the public trainers collection, so the admin list looks them up here,
 * only for the rows on screen. `reload` re-reads them after a change.
 */
export function useUserEmails(uids: string[], reload = 0) {
  const uidsKey = [...new Set(uids)].sort().join(',')
  const key = `${uidsKey}|${reload}`
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    if (!uidsKey) return
    let cancelled = false
    const ids = uidsKey.split(',')
    const chunks: string[][] = []
    for (let i = 0; i < ids.length; i += IN_LIMIT) chunks.push(ids.slice(i, i + IN_LIMIT))
    Promise.all(chunks.map((c) => getDocs(query(collection(db, 'users'), where(documentId(), 'in', c)))))
      .then((snaps) => {
        if (cancelled) return
        const emails = new Map<string, string>()
        for (const snap of snaps) for (const d of snap.docs) emails.set(d.id, String(d.get('email') ?? ''))
        setResult({ key, emails, error: null })
      })
      .catch((err: Error) => !cancelled && setResult({ key, emails: new Map(), error: err.message }))
    return () => {
      cancelled = true
    }
  }, [uidsKey, key])

  const current = uidsKey && result?.key === key ? result : null
  return { emails: current?.emails ?? new Map<string, string>(), loading: uidsKey !== '' && current === null, error: current?.error ?? null }
}
