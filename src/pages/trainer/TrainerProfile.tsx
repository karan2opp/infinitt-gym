import { doc, updateDoc } from 'firebase/firestore'
import { useState, type FormEvent } from 'react'
import { ImageUpload } from '../../components/ImageUpload'
import { Field } from '../../components/Modal'
import { ErrorNote, SuccessNote } from '../../components/Spinner'
import { useAuth } from '../../hooks/useAuth'
import { friendlyAuthError } from '../../lib/authErrors'
import { db } from '../../lib/firebase'
import { btnGhost, btnPrimary, card, input } from '../../lib/styles'
import { useTrainerContext } from './useTrainerContext'

export default function TrainerProfile() {
  const { trainer } = useTrainerContext()
  const { firebaseUser, resetPassword } = useAuth()

  // the form starts from the saved record; TrainerLayout keeps `trainer` live, so we only read it once here
  const [draft, setDraft] = useState({
    name: trainer.name,
    speciality: trainer.speciality,
    bio: trainer.bio,
    photoUrl: trainer.photoUrl,
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pwNote, setPwNote] = useState<{ text: string; error: boolean } | null>(null)
  const set = (patch: Partial<typeof draft>) => {
    setSaved(false)
    setDraft((d) => ({ ...d, ...patch }))
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!firebaseUser) return
    setSaving(true)
    setError(null)
    try {
      const next = { ...draft, name: draft.name.trim(), speciality: draft.speciality.trim() }
      // firestore.rules lets a trainer change exactly these four fields on their own record
      await updateDoc(doc(db, 'trainers', trainer.id), next)
      await updateDoc(doc(db, 'users', firebaseUser.uid), { name: next.name })
      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your profile')
    } finally {
      setSaving(false)
    }
  }

  async function sendReset() {
    if (!firebaseUser?.email) return
    setPwNote(null)
    try {
      await resetPassword(firebaseUser.email)
      setPwNote({ text: `Reset link sent to ${firebaseUser.email}. Check your inbox (and spam).`, error: false })
    } catch (err) {
      setPwNote({ text: friendlyAuthError(err), error: true })
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={save} className={`${card} space-y-4 p-6`}>
        <div>
          <h2 className="text-lg font-bold text-white">Public profile</h2>
          <p className="text-sm text-slate-400">This is what members see on the Trainers page.</p>
        </div>
        <ErrorNote message={error} />
        {saved && <SuccessNote>Profile saved.</SuccessNote>}
        <ImageUpload value={draft.photoUrl} onChange={(photoUrl) => set({ photoUrl })} />
        <Field label="Name">
          <input className={input} required value={draft.name} onChange={(e) => set({ name: e.target.value })} />
        </Field>
        <Field label="Speciality">
          <input
            className={input}
            required
            value={draft.speciality}
            onChange={(e) => set({ speciality: e.target.value })}
          />
        </Field>
        <Field label="Bio">
          <textarea className={input} rows={4} value={draft.bio} onChange={(e) => set({ bio: e.target.value })} />
        </Field>
        <div className="flex justify-end">
          <button className={btnPrimary} disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>

      <section className={`${card} space-y-3 p-6`}>
        <h2 className="text-lg font-bold text-white">Account</h2>
        <p className="text-sm text-slate-400">
          Signed in as <span className="font-medium text-slate-200">{firebaseUser?.email}</span>
        </p>
        {pwNote && (pwNote.error ? <ErrorNote message={pwNote.text} /> : <SuccessNote>{pwNote.text}</SuccessNote>)}
        <button type="button" className={btnGhost} onClick={sendReset}>
          Email me a password reset link
        </button>
      </section>
    </div>
  )
}
