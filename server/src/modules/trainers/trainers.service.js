import { FieldValue } from 'firebase-admin/firestore'
import { getFirebase } from '../../config/firebase.js'
import { httpError } from '../../utils/httpError.js'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Gives a trainer profile that nobody owns its own login: a new Firebase Auth user (the email the admin assigns +
// a temporary password), users/{uid} with role "trainer", and trainers/{id}.uid pointing back at it.
// For someone who already has a member account, use POST /admin/users/:uid/trainer (link) instead.
export async function createTrainerAccount({ trainerId, email, password }) {
  if (typeof trainerId !== 'string' || !trainerId || trainerId.includes('/')) throw httpError(404, 'Trainer not found')
  if (typeof email !== 'string' || !EMAIL.test(email.trim())) throw httpError(400, 'Enter a valid email address')
  if (typeof password !== 'string' || password.length < 6) throw httpError(400, 'Password must be at least 6 characters')

  const { auth, db } = getFirebase()
  const ref = db.collection('trainers').doc(trainerId)
  const snap = await ref.get()
  if (!snap.exists) throw httpError(404, 'Trainer not found')
  if (snap.get('uid')) throw httpError(409, 'This trainer already has a login')

  const name = snap.get('name')
  const address = email.trim()
  let user
  try {
    // verified up front: an admin vouched for this address, and trainers never buy plans anyway
    user = await auth.createUser({ email: address, password, displayName: name, emailVerified: true })
  } catch (err) {
    if (err.code === 'auth/email-already-exists') {
      throw httpError(409, 'That email already has an account. Use "+ Add trainer" to link that member to this profile.')
    }
    if (err.code === 'auth/invalid-email' || err.code === 'auth/invalid-password') throw httpError(400, err.message)
    throw err
  }

  try {
    await db.runTransaction(async (tx) => {
      const trainer = await tx.get(ref)
      // someone else linked or deleted it while we were creating the login
      if (!trainer.exists) throw httpError(404, 'Trainer not found')
      if (trainer.get('uid')) throw httpError(409, 'This trainer already has a login')
      tx.set(db.collection('users').doc(user.uid), {
        name,
        email: address,
        role: 'trainer',
        trainerId,
        joinedAt: FieldValue.serverTimestamp(),
      })
      tx.update(ref, { uid: user.uid })
    })
  } catch (err) {
    await auth.deleteUser(user.uid).catch(() => undefined) // don't leave a half-made login behind
    throw err
  }
  return { uid: user.uid, email: address }
}
