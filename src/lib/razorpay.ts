import type { Plan } from '../types'
import { auth } from './firebase'

type CheckoutResponse = {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

type RazorpayInstance = {
  open: () => void
  on: (event: 'payment.failed', cb: (r: { error: { description: string } }) => void) => void
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance
  }
}

const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined
const apiUrl = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:3001'

// Memberships are only ever created by the server after a payment, so without a key nobody can join.
export const razorpayEnabled = Boolean(keyId)

let scriptPromise: Promise<void> | null = null
function loadCheckout(): Promise<void> {
  if (window.Razorpay) return Promise.resolve()
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve()
    script.onerror = () => {
      scriptPromise = null
      reject(new Error('Could not load Razorpay checkout. Check your connection.'))
    }
    document.head.appendChild(script)
  })
  return scriptPromise
}

// The server learns who is paying from the Firebase ID token, not from anything in the body.
async function post<T>(path: string, body: unknown): Promise<T> {
  const token = await auth.currentUser?.getIdToken()
  if (!token) throw new Error('Please log in first')
  let res: Response
  try {
    res = await fetch(`${apiUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('Could not reach the payment server. Is `npm start` running in /server?')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? 'Payment request failed')
  return data as T
}

export type Payment = { orderId: string; paymentId: string; verifyError?: string }

/**
 * Creates an order, opens Razorpay checkout, then asks the server to verify the signature. The server creates the
 * membership (memberships/{orderId}); if this call never happens, the Razorpay webhook creates it instead.
 */
export async function payForPlan(plan: Plan, user: { name: string; email: string }): Promise<Payment> {
  await loadCheckout()
  const order = await post<{ orderId: string; amount: number; currency: string; planName: string }>(
    '/razorpay/order',
    { planId: plan.id },
  )

  const response = await new Promise<CheckoutResponse>((resolve, reject) => {
    const rzp = new window.Razorpay!({
      key: keyId,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: 'Infinity Fitness',
      description: `${order.planName} membership`,
      prefill: { name: user.name, email: user.email },
      theme: { color: '#ff5a1a' },
      handler: resolve,
      // also fires after a successful payment; rejecting an already-resolved promise is a no-op
      modal: { ondismiss: () => reject(new Error('Payment cancelled')) },
    })
    rzp.on('payment.failed', (r) => reject(new Error(r.error.description)))
    rzp.open()
  })

  const payment: Payment = { orderId: response.razorpay_order_id, paymentId: response.razorpay_payment_id }
  try {
    await post('/razorpay/verify', {
      orderId: payment.orderId,
      paymentId: payment.paymentId,
      signature: response.razorpay_signature,
    })
  } catch (e) {
    // The money has moved, so don't fail here: the webhook can still create the membership.
    payment.verifyError = e instanceof Error ? e.message : 'verification failed'
  }
  return payment
}
