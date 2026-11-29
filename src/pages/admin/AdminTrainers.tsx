import { Mail, Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ImageUpload } from '../../components/ImageUpload'
import { Field, Modal } from '../../components/Modal'
import { ErrorNote, Spinner } from '../../components/Spinner'
import { Pagination } from '../../components/Pagination'
import { usePagedCollection } from '../../hooks/usePagedCollection'
import { usePrefixSearch } from '../../hooks/usePrefixSearch'
import { useUserEmails } from '../../hooks/useUserEmails'
import { api } from '../../lib/api'
import { crud } from '../../lib/crud'
import { resized } from '../../lib/imagekit'
import { btnDanger, btnGhost, btnPrimary, card, input } from '../../lib/styles'
import type { AppUser, Trainer } from '../../types'
import { AddTrainerModal } from './AddTrainerModal'
import { PromoteTrainerModal } from './PromoteTrainerModal'
import { TrainerLoginModal } from './TrainerLoginModal'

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
  const [search, setSearch] = useState('')
  // while the box has text, the list shows matches (name or speciality) instead of the paged list
  const found = usePrefixSearch<Trainer>('trainers', search, ['name', 'speciality'])
  const [emailsReload, setEmailsReload] = useState(0)
  const reload = () => {
    refresh()
    found.refresh()
    setEmailsReload((r) => r + 1)
  }
  const [editing, setEditing] = useState<{ id: string; draft: Draft } | null>(null)
  const [adding, setAdding] = useState(false)
  const [promoting, setPromoting] = useState<(AppUser & { id: string }) | null>(null)
  const [loginFor, setLoginFor] = useState<Trainer | null>(null)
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
      reload()
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  async function remove(t: Trainer) {
    const account = t.uid ? ' Their account goes back to being a regular member.' : ''
    if (!confirm(`Remove ${t.name} as a trainer?${account} Their profile disappears from the Trainers page, and any classes assigned to them will need another trainer.`)) return
    try {
      if (t.uid) await api('DELETE', `/admin/users/${t.uid}/trainer`)
      await trainers.remove(t.id)
      reload()
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not remove this trainer')
    }
  }

  const rows = found.searching ? found.rows : data
  const showSpinner = found.searching ? found.loading : loading && data.length === 0
  const busy = found.searching ? found.loading : loading
  // login emails live on users/{uid}, not on the public trainer profile, so look them up for the rows on screen
  const accounts = useUserEmails(rows.flatMap((t) => (t.uid ? [t.uid] : [])), emailsReload)
  const listError = (found.searching ? found.error : error) ?? accounts.error

  const set = (patch: Partial<Draft>) => setEditing((s) => s && { ...s, draft: { ...s.draft, ...patch } })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-60 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            className={`${input} pl-9`}
            type="search"
            autoComplete="off"
            placeholder="Search trainers by name or speciality"
            aria-label="Search trainers"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className={btnPrimary} onClick={() => setAdding(true)}>
          + Add trainer
        </button>
      </div>
      <ErrorNote message={listError ?? saveError} />
      {showSpinner ? (
        <Spinner />
      ) : (
        <ul className={`space-y-3 transition-opacity ${busy ? 'opacity-60' : ''}`}>
          {rows.map((t) => (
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
                <p className="mt-0.5 flex items-center gap-1.5 text-sm">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  {t.uid ? (
                    <span className="truncate text-slate-300">
                      {accounts.emails.get(t.uid) ?? (accounts.loading ? '…' : 'email not found')}
                    </span>
                  ) : (
                    <span className="text-slate-500">No login yet</span>
                  )}
                </p>
              </div>
              {!t.uid && (
                <button className={btnGhost} onClick={() => setLoginFor(t)}>
                  Create login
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
                Remove
              </button>
            </li>
          ))}
          {rows.length === 0 && !showSpinner && (
            <p className="text-slate-500">
              {found.searching ? `No trainer's name or speciality starts with "${search.trim()}".` : 'No trainers yet. Use “Add trainer” to promote a member.'}
            </p>
          )}
        </ul>
      )}
      {found.searching ? (
        found.capped && <p className="text-center text-xs text-slate-500">Showing the first matches. Type more to narrow it down.</p>
      ) : (
        <Pagination {...pagination} />
      )}

      {adding && (
        <AddTrainerModal
          onClose={() => setAdding(false)}
          onPick={(member) => {
            setAdding(false)
            setPromoting(member)
          }}
        />
      )}
      {loginFor && <TrainerLoginModal trainer={loginFor} onClose={() => setLoginFor(null)} onCreated={reload} />}
      {promoting && <PromoteTrainerModal user={promoting} onClose={() => setPromoting(null)} onDone={reload} />}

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
