import { config } from '../../config/env.js'
import { httpError } from '../../utils/httpError.js'

const BASE_URL = 'https://api.razorpay.com/v1'

// Thin wrapper over Razorpay's REST API (basic auth with the key id + secret).
export async function razorpayRequest(path, init = {}) {
  const { keyId, keySecret } = config.razorpay
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
    },
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw httpError(502, body.error?.description ?? 'Razorpay request failed')
  return body
}

export const createRazorpayOrder = (order) =>
  razorpayRequest('/orders', { method: 'POST', body: JSON.stringify(order) })

export const fetchRazorpayOrder = (orderId) => razorpayRequest(`/orders/${encodeURIComponent(orderId)}`)
