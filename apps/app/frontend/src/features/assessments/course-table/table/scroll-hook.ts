import { useEffect } from 'react'
import { useTableStore } from './store.js'

export const useScrollSync = (
  scrollerRef: React.RefObject<HTMLDivElement | null>
) => {
  useEffect(() => {
    const scroller = scrollerRef?.current
    if (!scroller) {
      return
    }
    const onScroll = () => {
      const x = scroller.scrollLeft || 0

      useTableStore.getState().setScrollerScrollLeft(x)
    }

    onScroll()

    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      scroller.removeEventListener('scroll', onScroll)
    }
  }, [scrollerRef])
}
