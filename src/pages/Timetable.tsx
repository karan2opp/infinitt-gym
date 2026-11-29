import { SectionTitle } from '../components/SectionTitle'
import { ErrorNote, Spinner } from '../components/Spinner'
import { useCollection } from '../hooks/useCollection'
import { card } from '../lib/styles'
import { DAYS, type Timing, type Trainer } from '../types'

export default function Timetable() {
  const timings = useCollection<Timing>('timings')
  const trainers = useCollection<Trainer>('trainers')

  const trainerName = (id: string) => trainers.data.find((t) => t.id === id)?.name ?? 'TBA'

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <SectionTitle>Classes &amp; Timetable</SectionTitle>
      <p className="mt-2 text-slate-400">Drop in to any session that suits you.</p>

      <div className="mt-8">
        <ErrorNote message={timings.error} />
        {timings.loading || trainers.loading ? (
          <Spinner />
        ) : timings.data.length === 0 ? (
          <p className="text-slate-500">No sessions scheduled yet.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {DAYS.map((day) => {
              const slots = timings.data
                .filter((t) => t.day === day)
                .sort((a, b) => a.startTime.localeCompare(b.startTime))
              if (slots.length === 0) return null
              return (
                <section key={day} className={`${card} p-5`}>
                  <h2 className="font-bold text-brand">{day}</h2>
                  <ul className="mt-3 divide-y divide-slate-800">
                    {slots.map((s) => (
                      <li key={s.id} className="flex items-center justify-between py-2 text-sm">
                        <div>
                          <p className="font-medium text-white">{s.title}</p>
                          <p className="text-slate-500">with {trainerName(s.trainerId)}</p>
                        </div>
                        <span className="text-slate-300">
                          {s.startTime} – {s.endTime}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
