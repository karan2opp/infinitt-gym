import { NavLink, Outlet } from 'react-router-dom'
import { ErrorNote, Spinner } from '../../components/Spinner'
import { useAuth } from '../../hooks/useAuth'
import { useTrainerDoc } from '../../hooks/useTrainerDoc'

const tabs = [
  { to: '/trainer', label: 'Overview', end: true },
  { to: '/trainer/schedule', label: 'My schedule' },
  { to: '/trainer/profile', label: 'Profile' },
]

export default function TrainerLayout() {
  const { profile, trainerId } = useAuth()
  const { trainer, loading, error } = useTrainerDoc(trainerId)

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="font-display text-3xl font-extrabold uppercase italic text-white">
        Trainer area <span className="text-brand">/</span>
      </h1>
      <p className="mt-1 text-slate-400">Hi {profile?.name ?? 'coach'}, here's your week at Infinity Fitness.</p>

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
        {loading ? (
          <Spinner />
        ) : !trainer ? (
          <ErrorNote
            message={
              error ??
              "Your login isn't linked to a trainer profile (it may have been deleted). Ask an admin to fix it."
            }
          />
        ) : (
          <Outlet context={{ trainer }} />
        )}
      </div>
    </div>
  )
}
