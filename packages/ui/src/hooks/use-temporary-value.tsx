import { useCallback, useEffect, useRef, useState } from 'react'

export const useTemporaryValue = <T,>(
  defaultValue: T,
  timeoutMs: number
): {
  value: T
  set: (newValue: T) => void
} => {
  const [value, setValue] = useState(defaultValue)
  const timerRef = useRef<number | null>(null)

  const setTemporaryValue = useCallback(
    (newValue) => {
      setValue(newValue)
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
      timerRef.current = setTimeout(() => {
        setValue(defaultValue)
      }, timeoutMs)
    },
    [defaultValue, timeoutMs]
  )

  useEffect(
    () => () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    },
    []
  )

  return {
    set: setTemporaryValue,
    value,
  }
}
