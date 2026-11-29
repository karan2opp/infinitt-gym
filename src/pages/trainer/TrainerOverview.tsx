import { CalendarDays, Clock, Dumbbell } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ErrorNote, Spinner } from '../../components/Spinner'
import { useAuth } from '../../hooks/useAuth'
import { useTrainerSessions } from '../../hooks/useTrainerSessions'
import { resized } from '../../lib/imagekit'
import { card } from '../../lib/styles'
import { nextSession, sessionLength, todayName } from '../../lib/weekSessions'
import { useTrainerContext } from './useTrainerContext'

export default function TrainerOverview() {
  const { trainer } = useTrainerContext()
  const { trainerId } = useAuth()
  const { sessions, loading, error } = useTrainerSessions(trainerId)

  const today = todayName()
  const todays = sessions.filter((s) => s.day === today)
  const next = nextSession(sessions)
  const days = new Set(sessions.map((s) => s.day)).size

  return (
    <div className="space-y-6">
      <section className={`${card} flex flex-wrap items-center gap-5 p-6`}>
        {trainer.photoUrl ? (
          <img src={resized(trainer.photoUrl, 200)} alt="" className="h-20 w-20 rounded-xl object-cover" />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-slate-800 text-3xl font-bold text-slate-500">
            {trainer.name.charAt(0)}
          </div>
        )}
        <div className="min-w-48 flex-1">
          <p className="text-xl font-bold text-white">{trainer.name}</p>
          <p className="text-sm font-medium text-brand">{trainer.speciality}</p>
          <p className="mt-1 line-clamp-2 text-sm text-slate-400">{trainer.bio || 'No bio yet. Add one in Profile.'}</p>
        </div>
        <div className="flex gap-4 text-sm">
          <Link to="/trainer/profile" className="text-brand hover:underline">
            Edit profile
          </Link>
          <Link to="/trainers" className="text-slate-400 hover:text-white">
            View public page
          </Link>
        </div>
      </section>

      <ErrorNote message={error} />
      {loading ? (
        <Spinner />
      ) : sessions.length === 0 ? (
        <section className={`${card} p-6 text-slate-400`}>
          You don't have any classes yet. An admin assigns them from Admin → Timings, and they'll show up here.
        </section>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat icon={Dumbbell} label="Classes a week" value={String(sessions.length)} />
            <Stat icon={CalendarDays} label="Teaching days" value={String(days)} />
            <Stat
              icon={Clock}
              label="Next class"
              value={next ? `${next.day === today ? 'Today' : next.day.slice(0, 3)} ${next.startTime}` : '—'}
              hint={next?.title}
            />
          </div>

          <section className={`${card} space-y-3 p-6`}>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Today · {today}</h2>
            {todays.length === 0 ? (
              <p className="text-slate-400">No classes today. Enjoy the rest.</p>
            ) : (
              <ul className="divide-y divide-slate-800">
                {todays.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                    <span className="font-medium text-white">{s.title}</span>
                    <span className="text-sm text-slate-300">
                      {s.startTime} – {s.endTime} <span className="text-slate-500">· {sessionLength(s)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}

function Stat({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Clock
  label: string
  value: string
  hint?: string
}) {
  return (
    <div className={`${card} p-5`}>
      <Icon className="h-5 w-5 text-brand" strokeWidth={1.8} />
      <p className="mt-3 text-2xl font-extrabold text-white">{value}</p>
      <p className="text-sm text-slate-400">{label}</p>
      {hint && <p className="mt-0.5 truncate text-xs text-slate-500">{hint}</p>}
    </div>
  )
}
