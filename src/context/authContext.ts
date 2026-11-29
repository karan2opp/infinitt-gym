import type { User } from 'firebase/auth'
import { createContext } from 'react'
import type { AppUser } from '../types'

export type AuthState = {
  firebaseUser: User | null
  profile: AppUser | null
  isAdmin: boolean
  loading: boolean
  signup: (name: string, email: string, password: string) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  resetPassword: (email: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)
