import { useEffect, useRef, useState } from 'react'

export const useValueHasChanged = (value: any, duration = 500) => {
  const [animate, setAnimate] = useState(false)
  const lastValueRef = useRef<any>(undefined)
  const initializedRef = useRef(false)

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true
      lastValueRef.current = value
      return
    }

    if (lastValueRef.current === value) {
      return
    }

    lastValueRef.current = value
    setAnimate(true)

    const timer = setTimeout(() => setAnimate(false), duration)
    return () => clearTimeout(timer)
  }, [value, duration])

  return animate
}
