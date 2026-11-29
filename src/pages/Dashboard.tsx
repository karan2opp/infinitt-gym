import { Link, Navigate } from 'react-router-dom'
import { Pagination } from '../components/Pagination'
import { ErrorNote, Spinner } from '../components/Spinner'
import { useAuth } from '../hooks/useAuth'
import { usePagedCollection } from '../hooks/usePagedCollection'
import { formatDate, isActive } from '../lib/format'
import { btnPrimary, card } from '../lib/styles'
import type { Membership } from '../types'

export default function Dashboard() {
  const { firebaseUser, profile, isAdmin, isTrainer } = useAuth()

  // Admins and trainers never hold a membership, so a null filter value keeps both queries switched off.
  const filter = { field: 'userId', value: isAdmin || isTrainer ? null : firebaseUser?.uid }

  // Newest membership first. Only the first one is needed to know the current plan, so it gets its own
  // 1-row query: "current" then stays put while the history below is paged.
  const latest = usePagedCollection<Membership>('memberships', 'startDate', {
    direction: 'desc',
    pageSizes: [1],
    filter,
    count: false,
  })
  const history = usePagedCollection<Membership>('memberships', 'startDate', {
    direction: 'desc',
    pageSizes: [5, 10, 25],
    filter,
  })

  const newest = latest.rows[0]
  const current = newest && isActive(newest) ? newest : undefined

  // trainers have their own area instead of a membership dashboard
  if (isTrainer) return <Navigate to="/trainer" replace />

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Hi, {profile?.name ?? 'member'} 👋</h1>
        <p className="text-slate-400">{profile?.email}</p>
        {isAdmin && (
          <Link to="/admin" className="mt-2 inline-block text-sm text-brand hover:underline">
            Go to admin panel →
          </Link>
        )}
      </div>

      <ErrorNote message={latest.error ?? history.error} />

      <section className={`${card} p-6`}>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Current membership</h2>
        {isAdmin ? (
          <p className="mt-3 text-slate-400">Admin accounts don't need a membership.</p>
        ) : latest.loading ? (
          <Spinner />
        ) : current ? (
          <div className="mt-3">
            <p className="text-2xl font-bold text-white">{current.planName}</p>
            <p className="text-sm text-slate-400">
              {formatDate(current.startDate)} → {formatDate(current.endDate)}
            </p>
          </div>
        ) : (
          <div className="mt-3 flex items-center justify-between gap-4">
            <p className="text-slate-400">You don't have an active membership.</p>
            <Link to="/plans" className={btnPrimary}>
              Choose a plan
            </Link>
          </div>
        )}
      </section>

      {!isAdmin && history.rows.length > 0 && (
        <section className={`${card} space-y-4 p-6`}>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">History</h2>
          <ul className={`divide-y divide-slate-800 text-sm transition-opacity ${history.loading ? 'opacity-60' : ''}`}>
            {history.rows.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
                <span className="text-white">{m.planName}</span>
                <span className="text-slate-400">
                  {formatDate(m.startDate)} → {formatDate(m.endDate)}
                </span>
                <span className={isActive(m) ? 'text-emerald-400 light:text-emerald-600' : 'text-slate-500'}>
                  {isActive(m) ? 'Active' : m.status === 'cancelled' ? 'Cancelled' : 'Expired'}
                </span>
              </li>
            ))}
          </ul>
          <Pagination {...history.pagination} />
        </section>
      )}
    </div>
  )
}
