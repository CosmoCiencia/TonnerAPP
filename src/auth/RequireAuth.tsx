import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import ScreenLoader from '../app/ScreenLoader'
import { useAuth } from './auth.context'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { status, user } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <ScreenLoader />
  if (status === 'guest') return <Navigate to="/login" replace state={{ from: location }} />
  if (user?.status === 'pending') return <Navigate to="/pending-approval" replace />
  if (user?.status === 'blocked') return <Navigate to="/access-denied" replace />

  return children
}
