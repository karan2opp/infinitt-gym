import { FieldValue } from 'firebase-admin/firestore'
import { getFirebase } from '../../config/firebase.js'
import { httpError } from '../../utils/httpError.js'

const validId = (id) => typeof id === 'string' && id !== '' && !id.includes('/')

// Makes an existing member a trainer. Either links them to a trainer profile that has no account yet (`trainerId`),
// or creates a new profile for them (`speciality` + optional `bio`). Both sides are written in one transaction:
// users/{uid} gets role "trainer" + trainerId, and trainers/{id}.uid points back, which is what lets the trainer edit
// their own profile (see firestore.rules). The user's open session switches over live; no re-login needed.
export async function promoteToTrainer({ uid, trainerId, speciality, bio }) {
  if (!validId(uid)) throw httpError(404, 'User not found')
  const { db } = getFirebase()
  const userRef = db.collection('users').doc(uid)

  let trainerRef
  let profile = null // only when creating a new trainer profile
  if (trainerId !== undefined && trainerId !== null && trainerId !== '') {
    if (!validId(trainerId)) throw httpError(404, 'Trainer not found')
    trainerRef = db.collection('trainers').doc(trainerId)
  } else {
    const spec = typeof speciality === 'string' ? speciality.trim() : ''
    if (!spec || spec.length > 100) throw httpError(400, 'Speciality is required (up to 100 characters)')
    if (bio !== undefined && (typeof bio !== 'string' || bio.length > 1000)) throw httpError(400, 'Bio is too long')
    trainerRef = db.collection('trainers').doc()
    profile = { speciality: spec, bio: (bio ?? '').trim(), photoUrl: '' }
  }

  await db.runTransaction(async (tx) => {
    const user = await tx.get(userRef)
    if (!user.exists) throw httpError(404, 'User not found')
    if (user.get('role') !== 'member') {
      throw httpError(409, `Only members can be made trainers (this account is ${user.get('role')})`)
    }
    if (profile) {
      tx.create(trainerRef, { name: user.get('name'), ...profile, uid })
    } else {
      const trainer = await tx.get(trainerRef)
      if (!trainer.exists) throw httpError(404, 'Trainer not found')
      if (trainer.get('uid')) throw httpError(409, 'That trainer profile already belongs to another account')
      tx.update(trainerRef, { uid })
    }
    tx.update(userRef, { role: 'trainer', trainerId: trainerRef.id })
  })
  return { ok: true, trainerId: trainerRef.id }
}

// Back to a plain member. The trainer profile stays on the public page (an admin can delete it separately),
// it just has no account attached any more.
export async function demoteTrainer({ uid }) {
  if (!validId(uid)) throw httpError(404, 'User not found')
  const { db } = getFirebase()
  const userRef = db.collection('users').doc(uid)

  await db.runTransaction(async (tx) => {
    const user = await tx.get(userRef)
    if (!user.exists) throw httpError(404, 'User not found')
    if (user.get('role') !== 'trainer') throw httpError(409, 'This account is not a trainer')

    const trainerId = user.get('trainerId')
    const trainerRef = validId(trainerId) ? db.collection('trainers').doc(trainerId) : null
    const trainer = trainerRef ? await tx.get(trainerRef) : null // all reads before any write

    tx.update(userRef, { role: 'member', trainerId: FieldValue.delete() })
    if (trainer?.exists && trainer.get('uid') === uid) tx.update(trainerRef, { uid: FieldValue.delete() })
  })
  return { ok: true }
}
