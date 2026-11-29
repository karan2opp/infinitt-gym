import type { User } from 'firebase/auth'
import { createContext } from 'react'
import type { AppUser } from '../types'

export type AuthState = {
  firebaseUser: User | null
  profile: AppUser | null
  isAdmin: boolean
  isTrainer: boolean
  /** trainers/{id} of a trainer login, otherwise null */
  trainerId: string | null
  loading: boolean
  /** Whether the signed-in user has clicked the link in their verification email. */
  emailVerified: boolean
  signup: (name: string, email: string, password: string) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  resendVerification: () => Promise<void>
  /** Re-reads the user from Firebase (they may have verified in another tab or on their phone). Returns the result. */
  refreshVerification: () => Promise<boolean>
  resetPassword: (email: string) => Promise<void>
  /** Checks a reset-link code and returns the account's email. Rejects if the link is expired or used. */
  verifyResetCode: (code: string) => Promise<string>
  confirmReset: (code: string, newPassword: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)
