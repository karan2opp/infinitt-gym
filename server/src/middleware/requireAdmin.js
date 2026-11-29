import { getFirebase } from '../config/firebase.js'
import { httpError } from '../utils/httpError.js'

// Use after requireUser. The role lives in users/{uid}, the same source firestore.rules trusts.
export async function requireAdmin(req, _res, next) {
  const user = await getFirebase().db.collection('users').doc(req.user.uid).get()
  if (user.get('role') !== 'admin') throw httpError(403, 'Admins only')
  next()
}
