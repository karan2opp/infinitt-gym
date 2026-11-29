import { createHmac, timingSafeEqual } from 'node:crypto'

export const hmacSha256Hex = (secret, payload) => createHmac('sha256', secret).update(payload).digest('hex')

// Constant-time string comparison (timingSafeEqual throws on different lengths, so check that first).
export function safeEqual(a, b) {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}
