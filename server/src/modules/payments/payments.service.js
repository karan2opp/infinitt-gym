import { Timestamp } from 'firebase-admin/firestore'
import { config } from '../../config/env.js'
import { getFirebase } from '../../config/firebase.js'
import { hmacSha256Hex, safeEqual } from '../../utils/crypto.js'
import { httpError } from '../../utils/httpError.js'
import { createRazorpayOrder, fetchRazorpayOrder } from './razorpay.client.js'

const DAY_MS = 86_400_000

// `emailVerified` comes from the caller's ID token, so it can't be faked from the browser.
export async function createOrder({ uid, emailVerified, planId }) {
  const { db } = getFirebase()

  const user = await db.collection('users').doc(uid).get()
  if (!user.exists) throw httpError(403, 'Your profile is missing, please sign up again')
  if (user.get('role') !== 'member') throw httpError(403, 'Only members can join plans')
  if (!emailVerified) throw httpError(403, 'Please verify your email before buying a plan')

  // Price, name and duration are read here, so the browser can never choose its own.
  const plan =
    typeof planId === 'string' && planId && !planId.includes('/') ? await db.collection('plans').doc(planId).get() : null
  const price = Number(plan?.get('price'))
  const durationDays = Number(plan?.get('durationDays'))
  if (!plan?.exists || !plan.get('name') || !(price > 0) || !(durationDays > 0)) throw httpError(404, 'Plan not found')

  const active = await db.collection('memberships').where('userId', '==', uid).where('status', '==', 'active').get()
  if (active.docs.some((d) => d.get('endDate').toMillis() > Date.now())) {
    throw httpError(409, 'You already have an active plan')
  }

  const order = await createRazorpayOrder({
    amount: Math.round(price * 100), // paise
    currency: 'INR',
    receipt: `rcpt_${Date.now()}`,
    // everything fulfillOrder() needs later; Razorpay hands it back on the order and the webhook
    notes: { userId: uid, planId, planName: plan.get('name'), durationDays: String(durationDays) },
  })
  return { orderId: order.id, amount: order.amount, currency: order.currency, planName: plan.get('name') }
}

// Creates memberships/{orderId} if it doesn't exist yet. The order id doubles as the document id, which makes this
// idempotent: verify + webhook + Razorpay's webhook retries all land on the same document.
// `onlyFor` (the caller's uid, on the verify path) makes it refuse to create anyone else's membership.
async function fulfillOrder(orderId, paymentId, onlyFor) {
  const order = await fetchRazorpayOrder(orderId)
  const { userId, planId, planName, durationDays } = order.notes ?? {}
  const days = Number(durationDays)
  if (!userId || !planId || !planName || !(days > 0)) return { status: 'ignored' }
  if (onlyFor && userId !== onlyFor) throw httpError(403, 'This order does not belong to you')

  const { db } = getFirebase()
  const ref = db.collection('memberships').doc(orderId)
  const created = await db.runTransaction(async (tx) => {
    if ((await tx.get(ref)).exists) return false
    const start = new Date()
    tx.create(ref, {
      userId,
      planId,
      planName,
      startDate: Timestamp.fromDate(start),
      endDate: Timestamp.fromDate(new Date(start.getTime() + days * DAY_MS)),
      status: 'active',
      orderId,
      paymentId,
      amount: order.amount / 100,
    })
    return true
  })
  return { status: created ? 'created' : 'exists' }
}

// Fast path: the browser reports a successful checkout, we check Razorpay's signature and create the membership now.
export async function verifyPayment({ uid, orderId, paymentId, signature }) {
  if (![orderId, paymentId, signature].every((v) => typeof v === 'string' && v)) {
    throw httpError(400, 'orderId, paymentId and signature are required')
  }
  if (!safeEqual(hmacSha256Hex(config.razorpay.keySecret, `${orderId}|${paymentId}`), signature)) {
    throw httpError(400, 'Invalid payment signature')
  }
  const { status } = await fulfillOrder(orderId, paymentId, uid)
  if (status === 'ignored') throw httpError(400, 'This order is not a membership purchase')
  return { ok: true, orderId }
}

// Safety net: Razorpay calls us when an order is paid, so a membership appears even if the customer closed the tab.
// `rawBody` must be the exact bytes Razorpay sent, because that is what the signature covers.
export async function processWebhook({ rawBody, signature }) {
  const { webhookSecret } = config.razorpay
  if (!webhookSecret) throw httpError(503, 'RAZORPAY_WEBHOOK_SECRET is not set on the server')
  if (!safeEqual(hmacSha256Hex(webhookSecret, rawBody), signature)) throw httpError(400, 'Invalid webhook signature')

  let event
  try {
    event = JSON.parse(rawBody.toString('utf8'))
  } catch {
    throw httpError(400, 'Invalid JSON')
  }
  if (event.event !== 'order.paid') return { ok: true, ignored: event.event }

  const orderId = event.payload?.order?.entity?.id
  const paymentId = event.payload?.payment?.entity?.id
  if (!orderId || !paymentId) throw httpError(400, 'order.paid payload is missing the order or payment')

  // An error here returns 5xx, so Razorpay retries the webhook later.
  const { status } = await fulfillOrder(orderId, paymentId)
  console.log(`webhook order.paid ${orderId}: ${status}`)
  return { ok: true, status }
}
