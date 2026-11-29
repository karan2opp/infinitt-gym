import { collection, getDocs, query, where } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { Pagination } from '../../components/Pagination'
import { ErrorNote, Spinner } from '../../components/Spinner'
import { usePagedCollection } from '../../hooks/usePagedCollection'
import { api } from '../../lib/api'
import { crud } from '../../lib/crud'
import { db } from '../../lib/firebase'
import { formatDate, isActive } from '../../lib/format'
import { btnDanger, btnGhost, card } from '../../lib/styles'
import type { AppUser, Membership } from '../../types'
import { MemberEditModal } from './MemberEditModal'
import { PromoteTrainerModal } from './PromoteTrainerModal'

const memberships = crud<Membership>('memberships')

// Firestore's `in` operator accepts at most 30 values per query.
const IN_LIMIT = 30

type Subs = { key: string; data: Membership[]; error: string | null }

export default function AdminMembers() {
  // users docs use the uid as doc id, so `id` is the uid. Newest members first.
  const users = usePagedCollection<AppUser & { id: string }>('users', 'joinedAt', { direction: 'desc' })
  const [subs, setSubs] = useState<Subs | null>(null)
  const [subsReload, setSubsReload] = useState(0)
  const [actionError, setActionError] = useState<string | null>(null)
  const [promoting, setPromoting] = useState<(AppUser & { id: string }) | null>(null)
  const [editing, setEditing] = useState<{ user: AppUser & { id: string }; membership: Membership | undefined } | null>(null)

  // Only fetch memberships for the users on the current page, not the whole collection.
  const uidsKey = users.rows.map((u) => u.id).join(',')
  const subsKey = `${uidsKey}:${subsReload}`

  useEffect(() => {
    if (!uidsKey) return
    let cancelled = false
    const uids = uidsKey.split(',')
    const chunks: string[][] = []
    for (let i = 0; i < uids.length; i += IN_LIMIT) chunks.push(uids.slice(i, i + IN_LIMIT))

    Promise.all(
      chunks.map((c) => getDocs(query(collection(db, 'memberships'), where('userId', 'in', c)))),
    )
      .then((snaps) => {
        if (cancelled) return
        const data = snaps.flatMap((s) => s.docs.map((d) => ({ id: d.id, ...d.data() }) as Membership))
        setSubs({ key: subsKey, data, error: null })
      })
      .catch((err: Error) => !cancelled && setSubs({ key: subsKey, data: [], error: err.message }))

    return () => {
      cancelled = true
    }
  }, [uidsKey, subsKey])

  const subsLoading = uidsKey !== '' && subs?.key !== subsKey

  async function cancel(m: Membership) {
    if (!confirm(`Cancel ${m.planName} membership?`)) return
    try {
      await memberships.update(m.id, { status: 'cancelled' })
      setSubsReload((r) => r + 1) // re-read this page's memberships
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Update failed')
    }
  }

  async function demote(u: AppUser & { id: string }) {
    if (!confirm(`Make ${u.name} a regular member again? They lose the trainer area. Their trainer profile stays on the Trainers page.`)) return
    setActionError(null)
    try {
      await api('DELETE', `/admin/users/${u.id}/trainer`)
      users.refresh()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not change the role')
    }
  }

  const latest = (uid: string) =>
    (subs?.data ?? [])
      .filter((m) => m.userId === uid)
      .sort((a, b) => b.startDate.toMillis() - a.startDate.toMillis())[0]

  if (users.loading && users.rows.length === 0 && !users.error) return <Spinner />

  return (
    <div className="space-y-4">
      <ErrorNote message={users.error ?? subs?.error ?? actionError} />
      <div className={`${card} overflow-x-auto transition-opacity ${users.loading ? 'opacity-60' : ''}`}>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-4 py-3">Member</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Expires</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {users.rows.map((u) => {
              const isStaff = u.role !== 'member' // admins and trainers never hold a plan
              const m = isStaff ? undefined : latest(u.id)
              const active = m ? isActive(m) : false
              const pending = subsLoading && !isStaff
              return (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">
                      {u.name} {isStaff && <span className="ml-1 text-xs text-brand">{u.role}</span>}
                    </p>
                    <p className="text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{pending ? '…' : (m?.planName ?? '—')}</td>
                  <td className="px-4 py-3 text-slate-300">{pending ? '…' : formatDate(m?.endDate)}</td>
                  <td className={`px-4 py-3 ${active ? 'text-emerald-400 light:text-emerald-600' : 'text-slate-500'}`}>
                    {pending
                      ? '…'
                      : isStaff
                        ? 'Staff'
                        : !m
                          ? 'No membership'
                          : active
                            ? 'Active'
                            : m.status === 'cancelled'
                              ? 'Cancelled'
                              : 'Expired'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    {!isStaff && !pending && (
                      <div className="flex justify-end gap-2">
                        <button className={`${btnGhost} !px-3 !py-1`} onClick={() => setEditing({ user: u, membership: m })}>
                          Edit
                        </button>
                        {m && active && (
                          <button className={`${btnDanger} !px-3 !py-1`} onClick={() => cancel(m)}>
                            Cancel
                          </button>
                        )}
                        <button className={`${btnGhost} !px-3 !py-1`} onClick={() => setPromoting(u)}>
                          Make trainer
                        </button>
                      </div>
                    )}
                    {u.role === 'trainer' && (
                      <button className={`${btnGhost} !px-3 !py-1`} onClick={() => demote(u)}>
                        Remove trainer
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
            {users.rows.length === 0 && !users.loading && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No members yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination {...users.pagination} />

      {promoting && (
        <PromoteTrainerModal user={promoting} onClose={() => setPromoting(null)} onDone={() => users.refresh()} />
      )}

      {editing && (
        <MemberEditModal
          user={editing.user}
          membership={editing.membership}
          onClose={() => setEditing(null)}
          onSaved={() => {
            users.refresh() // the name may have changed
            setSubsReload((r) => r + 1)
          }}
        />
      )}
    </div>
  )
}
