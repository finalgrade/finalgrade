import { useEffect, useRef } from 'react'

export const useOnUnmount = (fn: () => void) => {
  const fnRef = useRef(fn)
  fnRef.current = fn

  useEffect(() => {
    return () => {
      fnRef.current()
    }
  }, [])
}
