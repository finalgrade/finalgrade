import { ScrollArea as RadixScrollArea } from 'radix-ui'
import type { FC } from 'react'
import { tw } from '../lib/tw.js'

const Root: FC<{
  className?: string
  children?: React.ReactNode
  style?: React.CSSProperties
  ref?: React.Ref<HTMLDivElement>
}> = ({ className, children, ref }) => {
  return (
    <RadixScrollArea.Root
      className={tw('h-full overflow-hidden', className)}
      type="hover"
      ref={ref}
    >
      {children}
      <RadixScrollArea.Scrollbar
        forceMount
        orientation="vertical"
        className="z-10 mr-0.5 w-0.5 touch-none opacity-80 transition-opacity duration-400 select-none data-[state=hidden]:opacity-0"
      >
        <RadixScrollArea.Thumb className="bg-gray-900/50" />
      </RadixScrollArea.Scrollbar>

      <RadixScrollArea.Scrollbar
        forceMount
        orientation="horizontal"
        className="z-10 mb-0.5 h-0.5 touch-none opacity-80 transition-opacity duration-400 select-none data-[state=hidden]:opacity-0"
      >
        <RadixScrollArea.Thumb className="bg-gray-900/50" />
      </RadixScrollArea.Scrollbar>
    </RadixScrollArea.Root>
  )
}

const Viewport: FC<{
  className?: string
  children?: React.ReactNode
  style?: React.CSSProperties
  ref?: React.Ref<HTMLDivElement>
}> = ({ className, children, ref }) => {
  return (
    <RadixScrollArea.Viewport className={tw('size-full', className)} ref={ref}>
      {children}
    </RadixScrollArea.Viewport>
  )
}

export const ScrollArea = {
  Root,
  Viewport,
}
