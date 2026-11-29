import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Field } from '../components/Modal'
import { ErrorNote } from '../components/Spinner'
import { useAuth } from '../hooks/useAuth'
import { btnPrimary, card, input } from '../lib/styles'

function friendlyError(e: unknown) {
  const code = (e as { code?: string }).code ?? ''
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
    return 'Incorrect email or password.'
  if (code.includes('email-already-in-use')) return 'An account with this email already exists.'
  if (code.includes('weak-password')) return 'Password must be at least 6 characters.'
  if (code.includes('invalid-email')) return 'Enter a valid email address.'
  if (code.includes('too-many-requests')) return 'Too many attempts. Please try again in a few minutes.'
  return e instanceof Error ? e.message : 'Something went wrong.'
}

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M3 3l18 18" />}
    </svg>
  )
}

export default function AuthForm({ mode }: { mode: 'login' | 'signup' | 'forgot' }) {
  const { firebaseUser, login, signup, resetPassword } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  if (firebaseUser) return <Navigate to={from} replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (mode === 'forgot') {
        await resetPassword(email.trim())
        setSent(true)
      } else {
        if (mode === 'signup') await signup(name.trim(), email, password)
        else await login(email, password)
        navigate(from, { replace: true })
      }
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setBusy(false)
    }
  }

  const isSignup = mode === 'signup'
  const isForgot = mode === 'forgot'

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <form onSubmit={submit} className={`${card} space-y-4 p-8`}>
        <h1 className="text-2xl font-extrabold text-white">
          {isForgot ? 'Reset your password' : isSignup ? 'Create your account' : 'Welcome back'}
        </h1>
        {isForgot && !sent && (
          <p className="text-sm text-slate-400">Enter your account email and we'll send you a link to set a new password.</p>
        )}
        <ErrorNote message={error} />
        {sent && (
          <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300 light:text-emerald-700">
            If an account exists for {email.trim()}, a reset link is on its way. Check your inbox (and spam folder).
          </p>
        )}
        {isSignup && (
          <Field label="Full name">
            <input className={input} required value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
        )}
        <Field label="Email">
          <input className={input} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        {!isForgot && (
          <Field label="Password">
            <div className="relative">
              <input
                className={`${input} pr-11`}
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-400 hover:text-white"
              >
                <EyeIcon off={showPassword} />
              </button>
            </div>
            {mode === 'login' && (
              <div className="mt-2 text-right">
                <Link to="/forgot-password" className="text-sm text-brand hover:underline">
                  Forgot password?
                </Link>
              </div>
            )}
          </Field>
        )}
        <button className={`${btnPrimary} w-full`} disabled={busy}>
          {busy ? 'Please wait…' : isForgot ? (sent ? 'Resend link' : 'Send reset link') : isSignup ? 'Sign up' : 'Log in'}
        </button>
        <p className="text-center text-sm text-slate-400">
          {isForgot ? (
            <Link to="/login" className="text-brand hover:underline">
              ← Back to log in
            </Link>
          ) : (
            <>
              {isSignup ? 'Already a member? ' : 'New here? '}
              <Link to={isSignup ? '/login' : '/signup'} className="text-brand hover:underline">
                {isSignup ? 'Log in' : 'Create an account'}
              </Link>
            </>
          )}
        </p>
      </form>
    </div>
  )
}
