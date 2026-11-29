import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Spinner } from './Spinner'

// UI-level guards only. Real enforcement is in firestore.rules.
export function RequireAuth() {
  const { firebaseUser, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Spinner />
  if (!firebaseUser) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  return <Outlet />
}

export function RequireTrainer() {
  const { isTrainer, loading } = useAuth()
  if (loading) return <Spinner />
  if (!isTrainer) return <Navigate to="/dashboard" replace />
  return <Outlet />
}

export function RequireAdmin() {
  const { isAdmin, loading } = useAuth()
  if (loading) return <Spinner />
  if (!isAdmin) return <Navigate to="/dashboard" replace />
  return <Outlet />
}
