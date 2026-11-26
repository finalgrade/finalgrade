import { Tooltip } from '@repo/ui/components/tooltip.js'
import { tw } from '@repo/ui/lib/tw.js'
import type { MaybePromise } from '@repo/utils'
import { Popover } from 'radix-ui'
import type { FC } from 'react'
import { PiCaretDownBold } from 'react-icons/pi'

const Root: FC<{
  className?: string
  children: React.ReactNode
}> = ({ className, ...props }) => {
  return (
    <Popover.Root modal={false}>
      <div
        className={tw('flex rounded-md text-brand-950', className)}
        {...props}
      />
    </Popover.Root>
  )
}

const Left: FC<{
  children: React.ReactNode
  label: string
  onClick?: () => MaybePromise<void>
}> = ({ children, label, ...props }) => {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <button
          type="button"
          className={tw(
            'flex h-8 cursor-pointer items-center gap-1.5 rounded-l-sm bg-brand-600 px-2 font-medium outline-0 transition-colors hover:bg-brand-700 focus:bg-brand-700'
          )}
          {...props}
        >
          {children}
        </button>
      </Tooltip.Trigger>
      <Tooltip.Content>{label}</Tooltip.Content>
    </Tooltip.Root>
  )
}

const Right: FC<{}> = ({ ...props }) => {
  return (
    <Popover.Trigger asChild>
      <button
        type="button"
        className={tw(
          'h-8 cursor-pointer rounded-r-sm border-l border-brand-700 bg-brand-600 p-2 pl-1 text-sm outline-0 transition-colors hover:bg-brand-700 focus:bg-brand-700'
        )}
        {...props}
      >
        <PiCaretDownBold />
      </button>
    </Popover.Trigger>
  )
}

const Items: FC<{
  className?: string
  children: React.ReactNode
}> = ({ className, ...props }) => {
  return (
    <Popover.Portal>
      <Popover.Content
        side="bottom"
        align="end"
        sideOffset={2}
        className="z-10 flex max-h-84 flex-col gap-1 overflow-hidden rounded-md bg-brand-600 p-1 shadow-lg outline-0 will-change-transform"
        {...props}
      />
    </Popover.Portal>
  )
}

const Item: FC<{
  className?: string
  children: React.ReactNode
  onClick: () => void
}> = ({ className, ...props }) => {
  return (
    <Popover.Close
      className={tw(
        'cursor-pointer rounded-sm p-2 text-left text-sm text-brand-50 outline-0 transition-colors hover:bg-brand-700 focus-visible:bg-brand-700',
        className
      )}
      {...props}
    />
  )
}

export const PopoverButton = {
  Item,
  Items,
  Left,
  Right,
  Root,
}
