import { type RefObject, useEffect } from 'react'

export const useResizeObserver = ({
  ref,
  onResize,
}: {
  ref: RefObject<HTMLElement | null>
  onResize?: (dimensions: DOMRectReadOnly) => void
}) => {
  useEffect(() => {
    if (!ref.current) {
      return
    }

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        onResize?.(entry.contentRect)
      }
    })

    observer.observe(ref.current)

    return () => {
      observer.disconnect()
    }
  }, [ref])
}
