import { FieldValue } from 'firebase-admin/firestore'
import { getFirebase } from '../../config/firebase.js'
import { httpError } from '../../utils/httpError.js'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function getTrainer(trainerId) {
  if (typeof trainerId !== 'string' || !trainerId || trainerId.includes('/')) throw httpError(404, 'Trainer not found')
  const ref = getFirebase().db.collection('trainers').doc(trainerId)
  const snap = await ref.get()
  if (!snap.exists) throw httpError(404, 'Trainer not found')
  return { ref, snap }
}

// Gives a trainer record a login: a Firebase Auth user plus users/{uid} with role "trainer", and trainers/{id}.uid
// pointing back at it (which is what lets that user edit their own trainer profile, see firestore.rules).
// The admin picks a temporary password and hands it over; the trainer can change it with "Forgot password".
export async function createTrainerAccount({ trainerId, email, password }) {
  if (typeof email !== 'string' || !EMAIL.test(email.trim())) throw httpError(400, 'Enter a valid email address')
  if (typeof password !== 'string' || password.length < 6) throw httpError(400, 'Password must be at least 6 characters')

  const { auth, db } = getFirebase()
  const { ref, snap } = await getTrainer(trainerId)
  if (snap.get('uid')) throw httpError(409, 'This trainer already has a login')

  const name = snap.get('name')
  const address = email.trim()
  let user
  try {
    // verified up front: an admin vouched for this address, and trainers never buy plans anyway
    user = await auth.createUser({ email: address, password, displayName: name, emailVerified: true })
  } catch (err) {
    if (err.code === 'auth/email-already-exists') throw httpError(409, 'That email already has an account')
    if (err.code === 'auth/invalid-email' || err.code === 'auth/invalid-password') throw httpError(400, err.message)
    throw err
  }

  try {
    const batch = db.batch()
    batch.set(db.collection('users').doc(user.uid), {
      name,
      email: address,
      role: 'trainer',
      trainerId,
      joinedAt: FieldValue.serverTimestamp(),
    })
    batch.update(ref, { uid: user.uid })
    await batch.commit()
  } catch (err) {
    await auth.deleteUser(user.uid).catch(() => undefined) // don't leave a half-made login behind
    throw err
  }
  return { uid: user.uid, email: address }
}

// Deletes the login (Auth user + users doc) and unlinks it from the trainer record. The trainer record stays.
export async function removeTrainerAccount({ trainerId }) {
  const { auth, db } = getFirebase()
  const { ref, snap } = await getTrainer(trainerId)
  const uid = snap.get('uid')
  if (!uid) return { ok: true }

  await auth.deleteUser(uid).catch((err) => {
    if (err.code !== 'auth/user-not-found') throw err
  })
  const batch = db.batch()
  batch.delete(db.collection('users').doc(uid))
  batch.update(ref, { uid: FieldValue.delete() })
  await batch.commit()
  return { ok: true }
}
