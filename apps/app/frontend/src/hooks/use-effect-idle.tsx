import { useEffect } from 'react'
import { runInIdleTime } from '@/lib/schedule.js'

export const useEffectOnIdle = (effect: () => void, deps: any[]) => {
  useEffect(() => {
    runInIdleTime(() => {
      effect()
    })
  }, deps)
}
