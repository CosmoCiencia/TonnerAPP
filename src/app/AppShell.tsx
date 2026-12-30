import { Suspense, useEffect, useLayoutEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'

import { RequireAuth } from '../auth/RequireAuth'
import BottomNav from './BottomNav'
import ErrorBoundary from './ErrorBoundary'
import { getScreenOrder, isAccountPath } from './navigation'
import ScreenLoader from './ScreenLoader'
import {
  AccessDeniedScreen,
  CatalogScreen,
  FavoritesScreen,
  ForgotPasswordScreen,
  HomeScreen,
  LoginScreen,
  PaintCalculator,
  PaintScreen,
  PendingApprovalScreen,
  ProfileScreen,
  RegisterScreen,
  ResetPasswordScreen,
  StoresScreen,
  preloadScreens,
} from './screens'
import Splash from './Splash'
import Toast from './Toast'
import TopBar from './TopBar'
import { useAppLinks } from './useAppLinks'
import { useSplashPhase } from './useSplashPhase'

export default function AppShell() {
  const { pathname } = useLocation()
  const splashPhase = useSplashPhase()
  const [screen, setScreen] = useState({ pathname, direction: 'forward' })

  useAppLinks()

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    preloadScreens()
  }, [])

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  if (screen.pathname !== pathname) {
    const goesForward = getScreenOrder(pathname) >= getScreenOrder(screen.pathname)
    setScreen({ pathname, direction: goesForward ? 'forward' : 'back' })
  }

  return (
    <div className={`tonner-shell ${splashPhase === 'cover' ? 'is-booting' : ''}`}>
      {splashPhase === 'done' ? null : <Splash isLeaving={splashPhase === 'leaving'} />}

      <div key={pathname} className="tonner-screen" data-direction={screen.direction}>
        <ErrorBoundary>
          <Suspense fallback={<ScreenLoader />}>
            <Routes>
              <Route path="/" element={<HomeScreen />} />
              <Route path="/catalog" element={<CatalogScreen />} />
              <Route path="/stores" element={<StoresScreen />} />
              <Route path="/paint" element={<PaintScreen />} />
              <Route path="/calculator" element={<PaintCalculator />} />
              <Route
                path="/favorites"
                element={
                  <RequireAuth>
                    <FavoritesScreen />
                  </RequireAuth>
                }
              />
              <Route path="/profile" element={<ProfileScreen />} />
              <Route path="/login" element={<LoginScreen />} />
              <Route path="/register" element={<RegisterScreen />} />
              <Route path="/forgot-password" element={<ForgotPasswordScreen />} />
              <Route path="/reset-password" element={<ResetPasswordScreen />} />
              <Route path="/pending-approval" element={<PendingApprovalScreen />} />
              <Route path="/access-denied" element={<AccessDeniedScreen />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </div>

      <TopBar />
      <Toast />
      {isAccountPath(pathname) ? null : <BottomNav />}
    </div>
  )
}
