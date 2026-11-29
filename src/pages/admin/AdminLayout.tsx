import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { ErrorNote } from '../../components/Spinner'
import { seedDemoData } from '../../lib/seed'
import { btnGhost } from '../../lib/styles'

const tabs = [
  { to: '/admin', label: 'Members', end: true },
  { to: '/admin/trainers', label: 'Trainers' },
  { to: '/admin/plans', label: 'Plans' },
  { to: '/admin/timings', label: 'Timings' },
  { to: '/admin/images', label: 'Site images' },
]

export default function AdminLayout() {
  const [seeding, setSeeding] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function seed() {
    if (!confirm('Add sample trainers, plans and class sessions? Run this once on an empty project.')) return
    setSeeding(true)
    setError(null)
    setMessage(null)
    try {
      await seedDemoData()
      setMessage('Sample data added.')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add sample data')
    } finally {
      setSeeding(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold uppercase italic text-white">
          Admin panel <span className="text-brand">/</span>
        </h1>
        <button className={btnGhost} onClick={seed} disabled={seeding}>
          {seeding ? 'Adding…' : 'Load sample data'}
        </button>
      </div>
      {message && <p className="mt-3 text-sm text-emerald-400 light:text-emerald-600">{message}</p>}
      <div className="mt-3">
        <ErrorNote message={error} />
      </div>
      <nav className="mt-6 flex gap-2 overflow-x-auto overflow-y-hidden border-b border-slate-800">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `-mb-px whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium ${
                isActive ? 'border-brand text-white' : 'border-transparent text-slate-400 hover:text-white'
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </nav>
      <div className="pt-6">
        <Outlet />
      </div>
    </div>
  )
}
