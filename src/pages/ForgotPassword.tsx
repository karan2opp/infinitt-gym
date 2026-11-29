import { ArrowLeft, KeyRound, MailCheck } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Field } from '../components/Modal'
import { ErrorNote } from '../components/Spinner'
import { useAuth } from '../hooks/useAuth'
import { friendlyAuthError } from '../lib/authErrors'
import { btnGhost, btnPrimary, card, input } from '../lib/styles'

const RESEND_SECONDS = 30

export default function ForgotPassword() {
  const { resetPassword } = useAuth()
  // the login page passes along whatever was typed in its email box
  const [email, setEmail] = useState((useLocation().state as { email?: string } | null)?.email ?? '')
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  async function send(address: string) {
    setBusy(true)
    setError(null)
    try {
      await resetPassword(address)
      setSentTo(address)
      setCooldown(RESEND_SECONDS)
    } catch (err) {
      setError(friendlyAuthError(err))
    } finally {
      setBusy(false)
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    void send(email.trim())
  }

  const back = (
    <Link to="/login" state={{ email }} className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
      <ArrowLeft className="h-4 w-4" /> Back to log in
    </Link>
  )

  if (sentTo) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className={`${card} space-y-5 p-8 text-center`}>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/15 text-brand">
            <MailCheck className="h-7 w-7" strokeWidth={1.7} />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-white">Check your email</h1>
            <p className="text-sm text-slate-400">
              If there's an account for <span className="break-all font-medium text-white">{sentTo}</span>, we've sent a
              link to reset its password.
            </p>
          </div>
          <ul className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/40 px-4 py-3 text-left text-sm text-slate-400">
            <li>• It can take a minute to arrive. Look in spam or promotions too.</li>
            <li>• The link works once and expires in about an hour.</li>
          </ul>
          <ErrorNote message={error} />
          <div className="space-y-2">
            <button
              type="button"
              className={`${btnGhost} w-full`}
              disabled={busy || cooldown > 0}
              onClick={() => void send(sentTo)}
            >
              {busy ? 'Sending…' : cooldown > 0 ? `Resend email in ${cooldown}s` : 'Resend email'}
            </button>
            <button type="button" className="text-sm text-brand hover:underline" onClick={() => setSentTo(null)}>
              Use a different email
            </button>
          </div>
          {back}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <form onSubmit={submit} className={`${card} space-y-5 p-8`}>
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand/15 text-brand">
          <KeyRound className="h-7 w-7" strokeWidth={1.7} />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold text-white">Forgot your password?</h1>
          <p className="text-sm text-slate-400">
            No problem. Enter the email you signed up with and we'll send you a link to choose a new one.
          </p>
        </div>
        <ErrorNote message={error} />
        <Field label="Email">
          <input
            className={input}
            type="email"
            required
            autoFocus
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <button className={`${btnPrimary} w-full`} disabled={busy}>
          {busy ? 'Sending…' : 'Send reset link'}
        </button>
        <div className="text-center">{back}</div>
      </form>
    </div>
  )
}
