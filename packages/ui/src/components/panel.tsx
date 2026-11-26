import {
  createContext,
  type FC,
  type HTMLProps,
  type ReactNode,
  use,
  useEffect,
  useRef,
  useState,
} from 'react'
import { tw } from '../lib/tw.js'
import { ScrollArea } from './scroll-area.js'

export type ScrollPosition = 'top' | 'bottom' | 'middle'

const ScrollCtx = createContext<{
  scrollPosition: ScrollPosition
  setScrollPosition: (scrollPosition: ScrollPosition) => void
}>({
  scrollPosition: 'top',
  setScrollPosition: () => {},
})

const useScrollPosition = () => {
  const ref = useRef<HTMLDivElement>(null)

  const ctx = use(ScrollCtx)

  useEffect(() => {
    const handleScroll = () => {
      if (!ref.current) {
        return
      }

      const { scrollTop, scrollHeight, clientHeight } = ref.current

      if (scrollTop === 0) {
        ctx.setScrollPosition('top')
      } else if (scrollTop + clientHeight === scrollHeight) {
        ctx.setScrollPosition('bottom')
      } else {
        ctx.setScrollPosition('middle')
      }
    }

    const current = ref.current

    if (current) {
      current.addEventListener('scroll', handleScroll)
    }

    return () => {
      if (current) {
        current.removeEventListener('scroll', handleScroll)
      }
    }
  }, [ctx])

  return {
    ref,
  }
}

/**
 * Component that provides a panel layout with a header, body, and footer.
 * It also manages scroll position state to apply styles based on the scroll position.
 */

export const PanelRoot: FC<{ children: ReactNode; className?: string }> = ({
  ...props
}) => {
  const [scrollPosition, setScrollPosition] = useState<ScrollPosition>('top')

  return (
    <ScrollCtx.Provider
      value={{
        scrollPosition,
        setScrollPosition,
      }}
    >
      <PanelInner {...props} />
    </ScrollCtx.Provider>
  )
}

const PanelInner: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  const ctx = use(ScrollCtx)

  return (
    <div
      className={tw('flex h-full flex-col', className)}
      data-scroll-position={ctx.scrollPosition}
      {...props}
    >
      {children}
    </div>
  )
}

const PanelHeader: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  const ctx = use(ScrollCtx)

  return (
    <header
      className={tw('z-10', className)}
      data-scroll-position={ctx.scrollPosition}
      {...props}
    >
      {children}
    </header>
  )
}

const PanelContent: FC<{
  children: ReactNode
  className?: string
  scrollable?: boolean
}> = ({ children, className, scrollable = true, ...props }) => {
  const ctx = use(ScrollCtx)

  const { ref } = useScrollPosition()

  const inner = (
    <div
      className={tw('h-full', className)}
      data-scroll-position={ctx.scrollPosition}
    >
      {children}
    </div>
  )

  if (!scrollable) {
    return inner
  }

  return (
    <ScrollArea.Root className={tw('relative flex-1')} {...props}>
      <ScrollArea.Viewport ref={ref}>{inner}</ScrollArea.Viewport>
    </ScrollArea.Root>
  )
}

const PanelFooter: FC<{
  children: ReactNode
  className?: string
  onTransitionEnd?: HTMLProps<HTMLDivElement>['onTransitionEnd']
  ref?: React.Ref<HTMLDivElement>
}> = ({ children, className, ...props }) => {
  const ctx = use(ScrollCtx)

  return (
    <footer
      className={tw('z-10', className)}
      data-scroll-position={ctx.scrollPosition}
      {...props}
    >
      {children}
    </footer>
  )
}

export const Panel = {
  Content: PanelContent,
  Footer: PanelFooter,
  Header: PanelHeader,
  Root: PanelRoot,
}
