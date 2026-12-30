import { useEffect, useState } from 'react'

type SplashPhase = 'cover' | 'leaving' | 'done'

const LEAVE_MS = 1500
const DONE_MS = 2450

export function useSplashPhase() {
  const [phase, setPhase] = useState<SplashPhase>('cover')

  useEffect(() => {
    const leaveTimer = window.setTimeout(() => setPhase('leaving'), LEAVE_MS)
    const doneTimer = window.setTimeout(() => setPhase('done'), DONE_MS)

    return () => {
      window.clearTimeout(leaveTimer)
      window.clearTimeout(doneTimer)
    }
  }, [])

  return phase
}
