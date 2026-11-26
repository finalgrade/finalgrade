import { tw } from '@repo/ui/lib/tw.js'
import { Popover } from 'radix-ui'
import type { FC, ReactNode } from 'react'
import { PiInfo } from 'react-icons/pi'

export const Info: FC<{
  children?: ReactNode
  className?: string
  size?: 'sm' | 'md'
}> = ({ children, className, size = 'sm', ...props }) => {
  return (
    <Popover.Root>
      <Popover.Trigger
        className={tw(
          'inline-block cursor-pointer text-xl text-gray-500 transition-colors hover:text-gray-800',
          className
        )}
        {...props}
      >
        <PiInfo />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className={tw(
            'pointer-events-auto z-50 max-h-80 overflow-y-scroll rounded-lg border border-gray-100 bg-white p-4 text-sm shadow-lg',
            size === 'sm' && 'w-40',
            size === 'md' && 'w-140'
          )}
        >
          {children || 'Keine Beschreibung verfügbar.'}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
