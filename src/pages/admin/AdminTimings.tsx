import { useState, type FormEvent } from 'react'
import { Field, Modal } from '../../components/Modal'
import { ErrorNote, Spinner } from '../../components/Spinner'
import { Pagination } from '../../components/Pagination'
import { useCollection } from '../../hooks/useCollection'
import { usePagedCollection } from '../../hooks/usePagedCollection'
import { crud } from '../../lib/crud'
import { timingSortKey } from '../../lib/timings'
import { btnDanger, btnGhost, btnPrimary, card, input } from '../../lib/styles'
import { DAYS, type Day, type Timing, type Trainer } from '../../types'

const timings = crud<Timing>('timings')
type Draft = Omit<Timing, 'id' | 'sortKey'>
const empty: Draft = { trainerId: '', title: '', day: 'Monday', startTime: '07:00', endTime: '08:00' }

export default function AdminTimings() {
  // Paginated and ordered by week position on the server; trainers stay a full live list for the dropdown.
  const slots = usePagedCollection<Timing>('timings', 'sortKey', { direction: 'asc' })
  const trainers = useCollection<Trainer>('trainers')
  const [editing, setEditing] = useState<{ id: string | null; draft: Draft } | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const trainerName = (id: string) => trainers.data.find((t) => t.id === id)?.name ?? 'Unknown'
  const sorted = slots.rows

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    if (editing.draft.endTime <= editing.draft.startTime) {
      setSaveError('End time must be after start time.')
      return
    }
    setSaving(true)
    setSaveError(null)
    try {
      const payload = { ...editing.draft, sortKey: timingSortKey(editing.draft.day, editing.draft.startTime) }
      if (editing.id) await timings.update(editing.id, payload)
      else await timings.create(payload)
      setEditing(null)
      slots.refresh()
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  async function remove(t: Timing) {
    if (!confirm(`Delete "${t.title}" on ${t.day}?`)) return
    try {
      await timings.remove(t.id)
      slots.refresh()
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  const set = (patch: Partial<Draft>) => setEditing((s) => s && { ...s, draft: { ...s.draft, ...patch } })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end gap-3">
        {trainers.data.length === 0 && !trainers.loading && (
          <span className="text-sm text-slate-500">Add a trainer first.</span>
        )}
        <button
          className={btnPrimary}
          disabled={trainers.data.length === 0}
          onClick={() => {
            setSaveError(null)
            setEditing({ id: null, draft: { ...empty, trainerId: trainers.data[0]?.id ?? '' } })
          }}
        >
          + Add session
        </button>
      </div>
      <ErrorNote message={slots.error ?? saveError} />
      {slots.loading && sorted.length === 0 ? (
        <Spinner />
      ) : (
        <ul className={`space-y-3 transition-opacity ${slots.loading ? 'opacity-60' : ''}`}>
          {sorted.map((t) => (
            <li key={t.id} className={`${card} flex flex-wrap items-center gap-x-4 gap-y-3 p-4`}>
              <div className="min-w-40 flex-1">
                <p className="font-semibold text-white">{t.title}</p>
                <p className="text-sm text-slate-400">
                  {t.day} · {t.startTime} – {t.endTime} · {trainerName(t.trainerId)}
                </p>
              </div>
              <button
                className={btnGhost}
                onClick={() => {
                  const { id, trainerId, title, day, startTime, endTime } = t
                  setSaveError(null)
                  setEditing({ id, draft: { trainerId, title, day, startTime, endTime } })
                }}
              >
                Edit
              </button>
              <button className={btnDanger} onClick={() => remove(t)}>
                Delete
              </button>
            </li>
          ))}
          {sorted.length === 0 && <p className="text-slate-500">No sessions yet.</p>}
        </ul>
      )}
      <Pagination {...slots.pagination} />

      {editing && (
        <Modal title={editing.id ? 'Edit session' : 'Add session'} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-4">
            <ErrorNote message={saveError} />
            <Field label="Class title">
              <input className={input} required value={editing.draft.title} onChange={(e) => set({ title: e.target.value })} />
            </Field>
            <Field label="Trainer">
              <select
                className={input}
                required
                value={editing.draft.trainerId}
                onChange={(e) => set({ trainerId: e.target.value })}
              >
                {trainers.data.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Day">
              <select className={input} value={editing.draft.day} onChange={(e) => set({ day: e.target.value as Day })}>
                {DAYS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Start">
                <input
                  className={input}
                  type="time"
                  required
                  value={editing.draft.startTime}
                  onChange={(e) => set({ startTime: e.target.value })}
                />
              </Field>
              <Field label="End">
                <input
                  className={input}
                  type="time"
                  required
                  value={editing.draft.endTime}
                  onChange={(e) => set({ endTime: e.target.value })}
                />
              </Field>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className={btnGhost} onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button className={btnPrimary} disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
