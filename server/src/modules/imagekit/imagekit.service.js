import { createHmac, randomUUID } from 'node:crypto'
import { config } from '../../config/env.js'

// ImageKit uploads must be signed with the private key, so the browser asks us for a one-off signature
// and then uploads straight to ImageKit. The private key never leaves the server.
export function createUploadAuth() {
  const token = randomUUID()
  const expire = Math.floor(Date.now() / 1000) + 60 * 30 // must be < 1 hour ahead
  const signature = createHmac('sha1', config.imagekit.privateKey).update(token + expire).digest('hex')
  return { token, expire, signature }
}
