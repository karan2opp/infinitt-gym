import { useState, type FormEvent } from 'react'
import { Field, Modal } from '../../components/Modal'
import { ErrorNote } from '../../components/Spinner'
import { useCollection } from '../../hooks/useCollection'
import { api } from '../../lib/api'
import { btnGhost, btnPrimary, input } from '../../lib/styles'
import type { AppUser, Trainer } from '../../types'

type Props = { user: AppUser & { id: string }; onClose: () => void; onDone: () => void }

/** Admin makes an existing member a trainer, either with a fresh trainer profile or by linking an unclaimed one. */
export function PromoteTrainerModal({ user, onClose, onDone }: Props) {
  const trainers = useCollection<Trainer>('trainers')
  const unclaimed = trainers.data.filter((t) => !t.uid).sort((a, b) => a.name.localeCompare(b.name))

  const [mode, setMode] = useState<'new' | 'existing'>('new')
  const [speciality, setSpeciality] = useState('')
  const [bio, setBio] = useState('')
  const [trainerId, setTrainerId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const chosenId = trainerId || unclaimed[0]?.id || ''

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api(
        'POST',
        `/admin/users/${user.id}/trainer`,
        mode === 'new' ? { speciality: speciality.trim(), bio: bio.trim() } : { trainerId: chosenId },
      )
      onDone()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not make this member a trainer')
      setBusy(false)
    }
  }

  const choice = (value: typeof mode, label: string, disabled = false) => (
    <label className={`flex items-center gap-2 text-sm ${disabled ? 'text-slate-600' : 'text-slate-200'}`}>
      <input
        type="radio"
        name="mode"
        className="accent-brand"
        checked={mode === value}
        disabled={disabled}
        onChange={() => setMode(value)}
      />
      {label}
    </label>
  )

  return (
    <Modal title={`Make ${user.name} a trainer`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-slate-400">
          {user.name} keeps the same login ({user.email}). They'll get the trainer area straight away, and can edit their
          own profile and photo there. They can't buy plans as a trainer, and any membership they already have is left
          as it is.
        </p>
        <ErrorNote message={error ?? trainers.error} />

        <div className="space-y-2">
          {choice('new', 'Create a new trainer profile for them')}
          {choice(
            'existing',
            unclaimed.length > 0
              ? 'Link them to an existing trainer profile'
              : 'Link to an existing profile (none available)',
            unclaimed.length === 0,
          )}
        </div>

        {mode === 'new' ? (
          <>
            <Field label="Speciality">
              <input
                className={input}
                required
                autoFocus
                maxLength={100}
                placeholder="e.g. Yoga & Mobility"
                value={speciality}
                onChange={(e) => setSpeciality(e.target.value)}
              />
            </Field>
            <Field label="Bio (optional)">
              <textarea className={input} rows={3} maxLength={1000} value={bio} onChange={(e) => setBio(e.target.value)} />
            </Field>
          </>
        ) : (
          <Field label="Trainer profile">
            <select className={input} value={chosenId} onChange={(e) => setTrainerId(e.target.value)}>
              {unclaimed.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} · {t.speciality}
                </option>
              ))}
            </select>
          </Field>
        )}

        <div className="flex justify-end gap-2">
          <button type="button" className={btnGhost} onClick={onClose}>
            Cancel
          </button>
          <button className={btnPrimary} disabled={busy || (mode === 'existing' && !chosenId)}>
            {busy ? 'Saving…' : 'Make trainer'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
