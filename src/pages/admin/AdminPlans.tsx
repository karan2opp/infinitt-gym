import { useState, type FormEvent } from 'react'
import { Field, Modal } from '../../components/Modal'
import { ErrorNote, Spinner } from '../../components/Spinner'
import { Pagination } from '../../components/Pagination'
import { usePagedCollection } from '../../hooks/usePagedCollection'
import { crud } from '../../lib/crud'
import { formatPrice } from '../../lib/format'
import { btnDanger, btnGhost, btnPrimary, card, input } from '../../lib/styles'
import type { Plan } from '../../types'

const plans = crud<Plan>('plans')

// Form state keeps numbers/lists as strings so inputs stay editable; converted on save.
type Draft = {
  name: string
  description: string
  price: string
  durationDays: string
  features: string
  popular: boolean
}
const empty: Draft = { name: '', description: '', price: '', durationDays: '30', features: '', popular: false }

export default function AdminPlans() {
  const {
    rows: data,
    loading,
    error,
    refresh,
    pagination,
  } = usePagedCollection<Plan>('plans', 'price', { direction: 'asc' })
  const [editing, setEditing] = useState<{ id: string | null; draft: Draft } | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    const { name, description, price, durationDays, features, popular } = editing.draft
    const payload = {
      name: name.trim(),
      description: description.trim(),
      popular,
      price: Number(price),
      durationDays: Number(durationDays),
      features: features.split('\n').map((f) => f.trim()).filter(Boolean),
    }
    setSaving(true)
    setSaveError(null)
    try {
      if (editing.id) await plans.update(editing.id, payload)
      else await plans.create(payload)
      setEditing(null)
      refresh()
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  async function remove(p: Plan) {
    if (!confirm(`Delete plan "${p.name}"?`)) return
    try {
      await plans.remove(p.id)
      refresh()
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  const set = (patch: Partial<Draft>) => setEditing((s) => s && { ...s, draft: { ...s.draft, ...patch } })

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button className={btnPrimary} onClick={() => setEditing({ id: null, draft: empty })}>
          + Add plan
        </button>
      </div>
      <ErrorNote message={error ?? saveError} />
      {loading && data.length === 0 ? (
        <Spinner />
      ) : (
        <ul className={`space-y-3 transition-opacity ${loading ? 'opacity-60' : ''}`}>
          {data.map((p) => (
            <li key={p.id} className={`${card} flex flex-wrap items-center gap-x-4 gap-y-3 p-4`}>
              <div className="min-w-40 flex-1">
                <p className="font-semibold text-white">{p.name}</p>
                <p className="text-sm text-slate-400">
                  {formatPrice(p.price)} · {p.durationDays} days · {p.features.length} features
                </p>
              </div>
              <button
                className={btnGhost}
                onClick={() =>
                  setEditing({
                    id: p.id,
                    draft: {
                      name: p.name,
                      description: p.description ?? '',
                      price: String(p.price),
                      durationDays: String(p.durationDays),
                      features: p.features.join('\n'),
                      popular: p.popular ?? false,
                    },
                  })
                }
              >
                Edit
              </button>
              <button className={btnDanger} onClick={() => remove(p)}>
                Delete
              </button>
            </li>
          ))}
          {data.length === 0 && <p className="text-slate-500">No plans yet.</p>}
        </ul>
      )}
      <Pagination {...pagination} />

      {editing && (
        <Modal title={editing.id ? 'Edit plan' : 'Add plan'} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-4">
            <ErrorNote message={saveError} />
            <Field label="Name">
              <input className={input} required value={editing.draft.name} onChange={(e) => set({ name: e.target.value })} />
            </Field>
            <Field label="Tagline">
              <input
                className={input}
                value={editing.draft.description}
                onChange={(e) => set({ description: e.target.value })}
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price (₹)">
                <input
                  className={input}
                  type="number"
                  min={0}
                  required
                  value={editing.draft.price}
                  onChange={(e) => set({ price: e.target.value })}
                />
              </Field>
              <Field label="Duration (days)">
                <input
                  className={input}
                  type="number"
                  min={1}
                  required
                  value={editing.draft.durationDays}
                  onChange={(e) => set({ durationDays: e.target.value })}
                />
              </Field>
            </div>
            <Field label="Features (one per line)">
              <textarea
                className={input}
                rows={4}
                value={editing.draft.features}
                onChange={(e) => set({ features: e.target.value })}
              />
            </Field>
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                className="h-4 w-4 accent-brand"
                checked={editing.draft.popular}
                onChange={(e) => set({ popular: e.target.checked })}
              />
              Highlight as "Most Popular"
            </label>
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
