import { applicationDefault, cert, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'
import { config } from './env.js'

let firebase

// Created on first use, so the server still starts (for ImageKit uploads) without Firebase admin credentials.
export function getFirebase() {
  if (!firebase) {
    const { projectId, serviceAccount } = config.firebase
    const app = initializeApp({
      projectId,
      credential: serviceAccount ? cert(JSON.parse(serviceAccount)) : applicationDefault(),
    })
    firebase = { auth: getAuth(app), db: getFirestore(app) }
  }
  return firebase
}
