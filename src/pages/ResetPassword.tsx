import { LinkIcon, LockKeyhole } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Field } from '../components/Modal'
import { PasswordInput } from '../components/PasswordInput'
import { ErrorNote, Spinner } from '../components/Spinner'
import { useAuth } from '../hooks/useAuth'
import { friendlyAuthError } from '../lib/authErrors'
import { btnPrimary, card } from '../lib/styles'

type Checked = { code: string; email: string | null }

/**
 * The page the password-reset email links to (Firebase console -> Authentication -> Templates -> Password reset ->
 * customize action URL -> https://<your-domain>/auth/action). It lets people choose the new password here, then sends
 * them to the login page.
 */
export default function ResetPassword() {
  const { verifyResetCode, confirmReset } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const code = params.get('mode') === 'resetPassword' ? params.get('oobCode') : null

  // `checked` belongs to one code; while it doesn't match the current code we are still verifying it
  const [checked, setChecked] = useState<Checked | null>(null)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!code) return
    let cancelled = false
    verifyResetCode(code)
      .then((email) => !cancelled && setChecked({ code, email }))
      .catch(() => !cancelled && setChecked({ code, email: null }))
    return () => {
      cancelled = true
    }
  }, [code, verifyResetCode])

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!code || !checked?.email) return
    if (password !== confirm) return setError("The two passwords don't match.")
    setBusy(true)
    setError(null)
    try {
      await confirmReset(code, password)
      navigate('/login', {
        replace: true,
        state: { email: checked.email, notice: 'Password updated. Log in with your new password.' },
      })
    } catch (err) {
      setError(friendlyAuthError(err))
      setBusy(false)
    }
  }

  const verifying = code !== null && checked?.code !== code
  const valid = code !== null && checked?.code === code && checked.email !== null

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      {verifying ? (
        <Spinner />
      ) : !valid ? (
        <div className={`${card} space-y-5 p-8 text-center`}>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-500/15 text-red-400">
            <LinkIcon className="h-7 w-7" strokeWidth={1.7} />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-white">This link isn't valid</h1>
            <p className="text-sm text-slate-400">
              Reset links work once and expire after about an hour. Request a new one and try again.
            </p>
          </div>
          <Link to="/forgot-password" className={`${btnPrimary} w-full`}>
            Request a new link
          </Link>
          <Link to="/login" className="inline-block text-sm text-slate-400 hover:text-white">
            Back to log in
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className={`${card} space-y-5 p-8`}>
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand/15 text-brand">
            <LockKeyhole className="h-7 w-7" strokeWidth={1.7} />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-white">Choose a new password</h1>
            <p className="text-sm text-slate-400">
              For <span className="break-all font-medium text-white">{checked.email}</span>
            </p>
          </div>
          <ErrorNote message={error} />
          <Field label="New password">
            <PasswordInput value={password} onChange={setPassword} autoComplete="new-password" autoFocus />
          </Field>
          <Field label="Confirm new password">
            <PasswordInput value={confirm} onChange={setConfirm} autoComplete="new-password" />
          </Field>
          <p className="-mt-2 text-xs text-slate-500">At least 6 characters.</p>
          <button className={`${btnPrimary} w-full`} disabled={busy}>
            {busy ? 'Updating…' : 'Update password'}
          </button>
        </form>
      )}
    </div>
  )
}
