import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Field } from '../components/Modal'
import { PasswordInput } from '../components/PasswordInput'
import { ErrorNote, SuccessNote } from '../components/Spinner'
import { useAuth } from '../hooks/useAuth'
import { friendlyAuthError } from '../lib/authErrors'
import { btnPrimary, card, input } from '../lib/styles'

type LocationState = { from?: string; email?: string; notice?: string } | null

export default function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const { firebaseUser, login, signup } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LocationState
  const from = state?.from ?? '/dashboard'

  const [name, setName] = useState('')
  // the reset-password page hands the email back so people don't retype it
  const [email, setEmail] = useState(state?.email ?? '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (firebaseUser) return <Navigate to={from} replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (mode === 'signup') await signup(name.trim(), email, password)
      else await login(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(friendlyAuthError(err))
    } finally {
      setBusy(false)
    }
  }

  const isSignup = mode === 'signup'

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <form onSubmit={submit} className={`${card} space-y-4 p-8`}>
        <h1 className="text-2xl font-extrabold text-white">{isSignup ? 'Create your account' : 'Welcome back'}</h1>
        {!isSignup && state?.notice && <SuccessNote>{state.notice}</SuccessNote>}
        <ErrorNote message={error} />
        {isSignup && (
          <Field label="Full name">
            <input className={input} required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
        )}
        <Field label="Email">
          <input
            className={input}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Password">
          <PasswordInput
            value={password}
            onChange={setPassword}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
          />
        </Field>
        {!isSignup && (
          <div className="-mt-2 text-right">
            <Link to="/forgot-password" state={{ email }} className="text-sm text-brand hover:underline">
              Forgot password?
            </Link>
          </div>
        )}
        <button className={`${btnPrimary} w-full`} disabled={busy}>
          {busy ? 'Please wait…' : isSignup ? 'Sign up' : 'Log in'}
        </button>
        <p className="text-center text-sm text-slate-400">
          {isSignup ? 'Already a member? ' : 'New here? '}
          <Link to={isSignup ? '/login' : '/signup'} className="text-brand hover:underline">
            {isSignup ? 'Log in' : 'Create an account'}
          </Link>
        </p>
      </form>
    </div>
  )
}
