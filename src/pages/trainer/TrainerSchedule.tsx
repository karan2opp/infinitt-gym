import { ErrorNote, Spinner } from '../../components/Spinner'
import { useAuth } from '../../hooks/useAuth'
import { useTrainerSessions } from '../../hooks/useTrainerSessions'
import { card } from '../../lib/styles'
import { groupByDay, sessionLength, todayName } from '../../lib/weekSessions'

export default function TrainerSchedule() {
  const { trainerId } = useAuth()
  const { sessions, loading, error } = useTrainerSessions(trainerId)
  const today = todayName()

  if (loading) return <Spinner />

  return (
    <div className="space-y-4">
      <ErrorNote message={error} />
      <p className="text-sm text-slate-400">
        Your weekly classes. They repeat every week. To change one, ask an admin (Admin → Timings).
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        {groupByDay(sessions).map(({ day, sessions: list }) => (
          <section
            key={day}
            className={`${card} p-5 ${day === today ? 'border-brand shadow-[0_0_30px_-12px_rgba(255,90,26,0.5)]' : ''}`}
          >
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-300">
              {day}
              {day === today && (
                <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold text-on-brand">Today</span>
              )}
            </h2>
            {list.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Day off</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {list.map((s) => (
                  <li key={s.id} className="rounded-lg bg-slate-950/40 px-3 py-2">
                    <p className="font-medium text-white">{s.title}</p>
                    <p className="text-sm text-slate-400">
                      {s.startTime} – {s.endTime} · {sessionLength(s)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
