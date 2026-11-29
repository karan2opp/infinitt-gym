import { useState, type FormEvent } from 'react'
import { Field, Modal } from '../../components/Modal'
import { PasswordInput } from '../../components/PasswordInput'
import { ErrorNote } from '../../components/Spinner'
import { api } from '../../lib/api'
import { btnGhost, btnPrimary, input } from '../../lib/styles'
import type { Trainer } from '../../types'

// No look-alike characters (0/O, 1/l/I) since this gets read out or typed from a message.
const ALPHABET = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789'
function generatePassword(length = 10) {
  const bytes = crypto.getRandomValues(new Uint32Array(length))
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('')
}

type Props = { trainer: Trainer; onClose: () => void; onCreated: () => void }

/** Admin gives a trainer a login. The API server creates the account; the password is shown once, here. */
export function TrainerLoginModal({ trainer, onClose, onCreated }: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState(generatePassword)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<{ email: string; password: string } | null>(null)
  const [copied, setCopied] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api('POST', `/admin/trainers/${trainer.id}/account`, { email: email.trim(), password })
      setDone({ email: email.trim(), password })
      onCreated()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the login')
    } finally {
      setBusy(false)
    }
  }

  const details = done
    ? `Infinity Fitness trainer login\n${window.location.origin}/login\nEmail: ${done.email}\nPassword: ${done.password}`
    : ''

  async function copy() {
    try {
      await navigator.clipboard.writeText(details)
      setCopied(true)
    } catch {
      setCopied(false) // clipboard blocked: the details are on screen to copy by hand
    }
  }

  return (
    <Modal title={done ? 'Login created' : `Create login for ${trainer.name}`} onClose={onClose}>
      {done ? (
        <div className="space-y-4">
          <p className="text-sm text-slate-400">
            Share these details with {trainer.name}. The password isn't stored anywhere you can read it again, so copy it
            now. They can change it later with <span className="text-slate-200">Forgot password</span> on the login page.
          </p>
          <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-100">
            {details}
          </pre>
          <div className="flex justify-end gap-2">
            <button type="button" className={btnGhost} onClick={copy}>
              {copied ? 'Copied ✓' : 'Copy details'}
            </button>
            <button type="button" className={btnPrimary} onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <p className="text-sm text-slate-400">
            {trainer.name} will be able to log in to see their classes and edit their public profile. They can't buy
            plans or use the admin panel.
          </p>
          <ErrorNote message={error} />
          <Field label="Email">
            <input
              className={input}
              type="email"
              required
              autoFocus
              autoComplete="off"
              placeholder="trainer@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="Temporary password">
            <PasswordInput value={password} onChange={setPassword} autoComplete="new-password" />
          </Field>
          <button type="button" className="text-sm text-brand hover:underline" onClick={() => setPassword(generatePassword())}>
            Generate a new one
          </button>
          <div className="flex justify-end gap-2">
            <button type="button" className={btnGhost} onClick={onClose}>
              Cancel
            </button>
            <button className={btnPrimary} disabled={busy}>
              {busy ? 'Creating…' : 'Create login'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}
