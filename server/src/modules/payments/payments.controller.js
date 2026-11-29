import * as payments from './payments.service.js'

export const createOrder = async (req, res) => {
  const { uid, email_verified: emailVerified } = req.user
  res.json(await payments.createOrder({ uid, emailVerified, planId: req.body?.planId }))
}

export const verify = async (req, res) => {
  const { orderId, paymentId, signature } = req.body ?? {}
  res.json(await payments.verifyPayment({ uid: req.user.uid, orderId, paymentId, signature }))
}

// This route uses express.raw(), so req.body is a Buffer (or missing when the request had no body).
export const webhook = async (req, res) => {
  const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0)
  const signature = String(req.headers['x-razorpay-signature'] ?? '')
  res.json(await payments.processWebhook({ rawBody, signature }))
}
