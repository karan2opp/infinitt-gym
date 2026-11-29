import { MailWarning } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { friendlyAuthError } from '../lib/authErrors'
import { btnGhost } from '../lib/styles'

const RESEND_SECONDS = 30

// Shown under the navbar to signed-in members who haven't clicked the link in their verification email yet.
export function VerifyEmailBanner() {
  const { firebaseUser, isAdmin, isTrainer, loading, emailVerified, resendVerification, refreshVerification } = useAuth()
  const [note, setNote] = useState<{ text: string; error: boolean } | null>(null)
  const [busy, setBusy] = useState<'resend' | 'check' | null>(null)
  const [cooldown, setCooldown] = useState(0)

  const visible = firebaseUser !== null && !loading && !isAdmin && !isTrainer && !emailVerified

  // People verify in another tab or on their phone, so re-check whenever they come back to this page.
  const refresh = useRef(refreshVerification)
  useEffect(() => {
    refresh.current = refreshVerification
  })
  useEffect(() => {
    if (!visible) return
    const check = () => void refresh.current().catch(() => undefined)
    check()
    window.addEventListener('focus', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.removeEventListener('focus', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [visible])

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  if (!visible) return null

  async function resend() {
    setBusy('resend')
    setNote(null)
    try {
      await resendVerification()
      setNote({ text: 'Sent! Check your inbox (and spam).', error: false })
      setCooldown(RESEND_SECONDS)
    } catch (err) {
      setNote({ text: friendlyAuthError(err), error: true })
    } finally {
      setBusy(null)
    }
  }

  async function check() {
    setBusy('check')
    setNote(null)
    try {
      if (!(await refreshVerification())) {
        setNote({ text: "Not verified yet. Click the link in the email first.", error: true })
      }
    } catch (err) {
      setNote({ text: friendlyAuthError(err), error: true })
    } finally {
      setBusy(null)
    }
  }

  return (
    <div role="status" className="border-b border-amber-500/30 bg-amber-500/10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 text-sm">
        <p className="flex min-w-0 flex-1 basis-64 items-center gap-2 text-amber-200 light:text-amber-900">
          <MailWarning className="h-4 w-4 shrink-0" />
          <span>
            Verify your email to buy a plan. We sent a link to{' '}
            <span className="break-all font-semibold">{firebaseUser?.email}</span>.
          </span>
        </p>
        {note && (
          <span className={note.error ? 'text-red-300 light:text-red-700' : 'text-emerald-300 light:text-emerald-700'}>
            {note.text}
          </span>
        )}
        <div className="flex gap-2">
          <button className={`${btnGhost} !px-3 !py-1`} disabled={busy !== null || cooldown > 0} onClick={resend}>
            {busy === 'resend' ? 'Sending…' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend email'}
          </button>
          <button className={`${btnGhost} !px-3 !py-1`} disabled={busy !== null} onClick={check}>
            {busy === 'check' ? 'Checking…' : "I've verified"}
          </button>
        </div>
      </div>
    </div>
  )
}
