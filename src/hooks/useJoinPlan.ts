import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { isActive } from '../lib/format'
import { payForPlan, razorpayEnabled, type Payment } from '../lib/razorpay'
import type { Membership, Plan } from '../types'
import { useAuth } from './useAuth'
import { useCollection } from './useCollection'

// How long to wait for the server (or the Razorpay webhook) to create the membership after a payment.
const FULFILL_TIMEOUT_MS = 30_000

export function useJoinPlan() {
  const { firebaseUser, profile, isAdmin, isTrainer, emailVerified } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const mine = useCollection<Membership>('memberships', 'userId', firebaseUser?.uid)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  // a paid order whose membership hasn't shown up yet
  const [awaiting, setAwaiting] = useState<Payment | null>(null)

  // Admins run the gym; they never hold a membership. The server and Firestore rules enforce this too.
  const blockedReason = isAdmin
    ? "Admins can't join plans"
    : isTrainer
      ? "Trainers can't join plans"
      : firebaseUser && !emailVerified // logged-out visitors still get the button, which sends them to log in
        ? 'Verify your email first'
        : mine.data.some(isActive)
          ? 'You already have a plan'
          : null

  // Members can't write memberships, so after paying we just watch for the server-created one (id = order id).
  const arrived = awaiting !== null && mine.data.some((m) => m.id === awaiting.orderId)
  useEffect(() => {
    if (!awaiting) return
    if (arrived) {
      navigate('/dashboard')
      return
    }
    const timer = setTimeout(() => {
      setError(
        `Payment ${awaiting.paymentId} went through, but your membership hasn't appeared yet. ` +
          `Refresh your dashboard in a minute; if it's still missing, contact us with that payment id.` +
          (awaiting.verifyError ? ` (${awaiting.verifyError})` : ''),
      )
      setAwaiting(null)
      setBusyId(null)
    }, FULFILL_TIMEOUT_MS)
    return () => clearTimeout(timer)
  }, [awaiting, arrived, navigate])

  async function join(plan: Plan) {
    if (!firebaseUser) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    if (blockedReason) return
    if (!razorpayEnabled) {
      setError('Payments are not set up: add VITE_RAZORPAY_KEY_ID and run the server (see README).')
      return
    }

    setBusyId(plan.id)
    setError(null)
    try {
      setAwaiting(
        await payForPlan(plan, { name: profile?.name ?? '', email: firebaseUser.email ?? '' }),
      )
      // busyId stays set until the membership arrives, so the buttons stay locked
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not complete the purchase')
      setBusyId(null)
    }
  }

  return { join, busyId, error, blockedReason }
}
