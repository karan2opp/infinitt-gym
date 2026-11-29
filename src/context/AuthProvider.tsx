import {
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  verifyPasswordResetCode,
  type User,
} from 'firebase/auth'
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { auth, db } from '../lib/firebase'
import type { AppUser } from '../types'
import { AuthContext, type AuthState } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [emailVerified, setEmailVerified] = useState(false)
  const [profile, setProfile] = useState<AppUser | null>(null)
  // uid the current `profile` snapshot belongs to, so we know when it has loaded
  const [profileUid, setProfileUid] = useState<string | null>(null)

  useEffect(
    () =>
      onAuthStateChanged(auth, (user) => {
        setFirebaseUser(user)
        setEmailVerified(user?.emailVerified ?? false)
        setAuthReady(true)
      }),
    [],
  )

  // Live profile listener: picks up the users/{uid} doc as soon as signup writes it.
  useEffect(() => {
    if (!firebaseUser) return
    return onSnapshot(doc(db, 'users', firebaseUser.uid), (snap) => {
      setProfile(snap.exists() ? ({ uid: snap.id, ...snap.data() } as AppUser) : null)
      setProfileUid(firebaseUser.uid)
    })
  }, [firebaseUser])

  const value = useMemo<AuthState>(() => {
    const currentProfile = firebaseUser && profile?.uid === firebaseUser.uid ? profile : null
    return {
      firebaseUser,
      profile: currentProfile,
      isAdmin: currentProfile?.role === 'admin',
      isTrainer: currentProfile?.role === 'trainer',
      trainerId: currentProfile?.role === 'trainer' ? (currentProfile.trainerId ?? null) : null,
      loading: !authReady || (firebaseUser !== null && profileUid !== firebaseUser.uid),
      emailVerified,
      async signup(name, email, password) {
        const cred = await createUserWithEmailAndPassword(auth, email, password)
        await updateProfile(cred.user, { displayName: name })
        await setDoc(doc(db, 'users', cred.user.uid), {
          name,
          email,
          role: 'member',
          joinedAt: serverTimestamp(),
        })
        // The account exists either way; if this fails the banner offers a resend.
        await sendEmailVerification(cred.user, { url: `${window.location.origin}/dashboard` }).catch(() => undefined)
      },
      async resendVerification() {
        if (!auth.currentUser) throw new Error('Please log in first')
        await sendEmailVerification(auth.currentUser, { url: `${window.location.origin}/dashboard` })
      },
      async refreshVerification() {
        const user = auth.currentUser
        if (!user) return false
        await user.reload()
        // the API server reads `email_verified` from the ID token, so fetch a fresh one now rather than in an hour
        if (user.emailVerified) await user.getIdToken(true)
        setEmailVerified(user.emailVerified)
        return user.emailVerified
      },
      async login(email, password) {
        await signInWithEmailAndPassword(auth, email, password)
      },
      async resetPassword(email) {
        // `url` is where Firebase's own "password changed" page sends people if our /auth/action page isn't wired up
        await sendPasswordResetEmail(auth, email, { url: `${window.location.origin}/login` })
      },
      verifyResetCode: (code) => verifyPasswordResetCode(auth, code),
      confirmReset: (code, newPassword) => confirmPasswordReset(auth, code, newPassword),
      logout: () => signOut(auth),
    }
  }, [firebaseUser, profile, profileUid, authReady, emailVerified])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
