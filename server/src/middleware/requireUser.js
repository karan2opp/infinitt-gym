import { getFirebase } from '../config/firebase.js'
import { httpError } from '../utils/httpError.js'

// The caller's identity comes from their Firebase ID token, never from the request body.
// On success `req.user` holds the decoded token (`req.user.uid`).
export async function requireUser(req, _res, next) {
  const token = /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1]
  if (!token) throw httpError(401, 'Please log in first')
  try {
    req.user = await getFirebase().auth.verifyIdToken(token)
  } catch {
    throw httpError(401, 'Your session has expired, please log in again')
  }
  next()
}
