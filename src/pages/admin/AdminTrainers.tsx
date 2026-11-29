import { useState, type FormEvent } from 'react'
import { ImageUpload } from '../../components/ImageUpload'
import { Field, Modal } from '../../components/Modal'
import { ErrorNote, Spinner } from '../../components/Spinner'
import { Pagination } from '../../components/Pagination'
import { usePagedCollection } from '../../hooks/usePagedCollection'
import { api } from '../../lib/api'
import { crud } from '../../lib/crud'
import { resized } from '../../lib/imagekit'
import { btnDanger, btnGhost, btnPrimary, card, input } from '../../lib/styles'
import type { AppUser, Trainer } from '../../types'
import { AddTrainerModal } from './AddTrainerModal'
import { PromoteTrainerModal } from './PromoteTrainerModal'

const trainers = crud<Trainer>('trainers')
// `uid` (the linked member account) is managed by the API server, never edited in this form
type Draft = Omit<Trainer, 'id' | 'uid'>

export default function AdminTrainers() {
  const {
    rows: data,
    loading,
    error,
    refresh,
    pagination,
  } = usePagedCollection<Trainer>('trainers', 'name', { direction: 'asc' })
  const [editing, setEditing] = useState<{ id: string; draft: Draft } | null>(null)
  const [adding, setAdding] = useState(false)
  const [promoting, setPromoting] = useState<(AppUser & { id: string }) | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    setSaving(true)
    setSaveError(null)
    try {
      await trainers.update(editing.id, editing.draft)
      setEditing(null)
      refresh()
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  async function remove(t: Trainer) {
    const warning = t.uid ? ' The linked account goes back to being a regular member.' : ''
    if (!confirm(`Delete trainer "${t.name}"?${warning}`)) return
    try {
      if (t.uid) await api('DELETE', `/admin/users/${t.uid}/trainer`)
      await trainers.remove(t.id)
      refresh()
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  async function demote(t: Trainer) {
    if (!t.uid) return
    if (!confirm(`Demote ${t.name} to a regular member? They lose the trainer area. This profile stays on the Trainers page.`)) return
    setSaveError(null)
    try {
      await api('DELETE', `/admin/users/${t.uid}/trainer`)
      refresh()
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not demote this trainer')
    }
  }

  const set = (patch: Partial<Draft>) => setEditing((s) => s && { ...s, draft: { ...s.draft, ...patch } })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">Trainers are members who've been given the trainer role.</p>
        <button className={btnPrimary} onClick={() => setAdding(true)}>
          + Add trainer
        </button>
      </div>
      <ErrorNote message={error ?? saveError} />
      {loading && data.length === 0 ? (
        <Spinner />
      ) : (
        <ul className={`space-y-3 transition-opacity ${loading ? 'opacity-60' : ''}`}>
          {data.map((t) => (
            <li key={t.id} className={`${card} flex flex-wrap items-center gap-x-4 gap-y-3 p-4`}>
              {t.photoUrl ? (
                <img src={resized(t.photoUrl, 120)} alt="" className="h-14 w-14 rounded-lg object-cover" />
              ) : (
                <div className="h-14 w-14 rounded-lg bg-slate-800" />
              )}
              <div className="min-w-40 flex-1">
                <p className="font-semibold text-white">
                  {t.name}{' '}
                  {t.uid && (
                    <span className="ml-1 rounded-full border border-emerald-500/40 px-2 py-0.5 text-[11px] font-medium text-emerald-400 light:text-emerald-700">
                      Has account
                    </span>
                  )}
                </p>
                <p className="text-sm text-slate-400">{t.speciality}</p>
              </div>
              {t.uid && (
                <button className={btnGhost} onClick={() => demote(t)}>
                  Demote to member
                </button>
              )}
              <button
                className={btnGhost}
                onClick={() => {
                  const { id, uid, ...draft } = t
                  void uid
                  setEditing({ id, draft })
                }}
              >
                Edit
              </button>
              <button className={btnDanger} onClick={() => remove(t)}>
                Delete
              </button>
            </li>
          ))}
          {data.length === 0 && <p className="text-slate-500">No trainers yet. Use “Add trainer” to promote a member.</p>}
        </ul>
      )}
      <Pagination {...pagination} />

      {adding && (
        <AddTrainerModal
          onClose={() => setAdding(false)}
          onPick={(member) => {
            setAdding(false)
            setPromoting(member)
          }}
        />
      )}
      {promoting && <PromoteTrainerModal user={promoting} onClose={() => setPromoting(null)} onDone={refresh} />}

      {editing && (
        <Modal title="Edit trainer" onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-4">
            <ErrorNote message={saveError} />
            <ImageUpload value={editing.draft.photoUrl} onChange={(photoUrl) => set({ photoUrl })} />
            <Field label="Name">
              <input className={input} required value={editing.draft.name} onChange={(e) => set({ name: e.target.value })} />
            </Field>
            <Field label="Speciality">
              <input
                className={input}
                required
                value={editing.draft.speciality}
                onChange={(e) => set({ speciality: e.target.value })}
              />
            </Field>
            <Field label="Bio">
              <textarea className={input} rows={3} value={editing.draft.bio} onChange={(e) => set({ bio: e.target.value })} />
            </Field>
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
