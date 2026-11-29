import { Timestamp } from 'firebase/firestore'
import { useState, type FormEvent } from 'react'
import { Field, Modal } from '../../components/Modal'
import { ErrorNote } from '../../components/Spinner'
import { useCollection } from '../../hooks/useCollection'
import { crud } from '../../lib/crud'
import { btnGhost, btnPrimary, input } from '../../lib/styles'
import type { AppUser, Membership, Plan } from '../../types'

const users = crud<AppUser & { id: string }>('users')
const memberships = crud<Membership>('memberships')

// <input type="date"> works in local "YYYY-MM-DD" strings.
const pad = (n: number) => String(n).padStart(2, '0')
const toInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const addDays = (value: string, days: number) => {
  const d = new Date(`${value}T00:00:00`)
  d.setDate(d.getDate() + days)
  return toInput(d)
}
// Memberships run through the end of their last day.
const startTs = (v: string) => Timestamp.fromDate(new Date(`${v}T00:00:00`))
const endTs = (v: string) => Timestamp.fromDate(new Date(`${v}T23:59:59`))

type Props = {
  user: AppUser & { id: string }
  membership: Membership | undefined // the member's latest one
  onClose: () => void
  onSaved: () => void
}

export function MemberEditModal({ user, membership, onClose, onSaved }: Props) {
  const plans = useCollection<Plan>('plans')

  const initial = {
    name: user.name,
    planId: membership?.planId ?? '',
    start: toInput((membership?.startDate ?? Timestamp.now()).toDate()),
    end: membership ? toInput(membership.endDate.toDate()) : '',
    status: membership?.status ?? 'active',
  }
  const [draft, setDraft] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const set = (patch: Partial<typeof draft>) => setDraft((d) => ({ ...d, ...patch }))

  const planList = [...plans.data].sort((a, b) => a.price - b.price)
  // the member's plan may have been deleted since; keep it selectable so it isn't silently swapped
  const orphan = membership && !planList.some((p) => p.id === membership.planId)

  function pickPlan(planId: string) {
    const plan = planList.find((p) => p.id === planId)
    // assigning a first plan: start today and default the expiry from the plan's duration (still editable)
    if (!membership && plan) {
      const today = toInput(new Date())
      set({ planId, start: today, end: addDays(today, plan.durationDays), status: 'active' })
    } else {
      set({ planId })
    }
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    const name = draft.name.trim()
    if (!name) return setError('Name is required.')
    if (draft.planId && (!draft.start || !draft.end)) return setError('Set both a start and an expiry date.')
    if (draft.planId && draft.end < draft.start) return setError('Expiry must be on or after the start date.')

    setSaving(true)
    setError(null)
    try {
      if (name !== initial.name) await users.update(user.id, { name })

      const plan = planList.find((p) => p.id === draft.planId)
      if (membership) {
        // only write what changed, so untouched dates keep their exact timestamps
        const patch: Partial<Omit<Membership, 'id'>> = {}
        if (draft.planId !== initial.planId) {
          patch.planId = draft.planId
          patch.planName = plan?.name ?? membership.planName
        }
        if (draft.start !== initial.start) patch.startDate = startTs(draft.start)
        if (draft.end !== initial.end) patch.endDate = endTs(draft.end)
        if (draft.status !== initial.status) patch.status = draft.status
        if (Object.keys(patch).length) await memberships.update(membership.id, patch)
      } else if (plan) {
        await memberships.create({
          userId: user.id,
          planId: plan.id,
          planName: plan.name,
          startDate: startTs(draft.start),
          endDate: endTs(draft.end),
          status: draft.status,
        })
      }
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
      setSaving(false)
    }
  }

  const hasPlan = draft.planId !== ''

  return (
    <Modal title="Edit member" onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <ErrorNote message={error ?? plans.error} />
        <Field label="Name">
          <input className={input} required value={draft.name} onChange={(e) => set({ name: e.target.value })} />
        </Field>
        <p className="-mt-2 text-sm text-slate-500">{user.email}</p>

        <Field label="Plan">
          <select className={input} value={draft.planId} onChange={(e) => pickPlan(e.target.value)}>
            {!membership && <option value="">No plan</option>}
            {orphan && <option value={membership.planId}>{membership.planName} (removed)</option>}
            {planList.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>

        {hasPlan && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Start date">
                <input
                  className={input}
                  type="date"
                  required
                  value={draft.start}
                  onChange={(e) => set({ start: e.target.value })}
                />
              </Field>
              <Field label="Expires">
                <input
                  className={input}
                  type="date"
                  required
                  value={draft.end}
                  min={draft.start}
                  onChange={(e) => set({ end: e.target.value })}
                />
              </Field>
            </div>
            <Field label="Status">
              <select
                className={input}
                value={draft.status}
                onChange={(e) => set({ status: e.target.value as Membership['status'] })}
              >
                <option value="active">Active</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </Field>
            <p className="text-xs text-slate-500">
              A membership past its expiry date shows as Expired, whatever its status.
              {!membership && ' This creates a membership without a payment record.'}
            </p>
          </>
        )}

        <div className="flex justify-end gap-2">
          <button type="button" className={btnGhost} onClick={onClose}>
            Cancel
          </button>
          <button className={btnPrimary} disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
