import { tw } from '@repo/ui/lib/tw.js'
import { Popover } from 'radix-ui'
import type { FC, ReactNode } from 'react'
import { IconButton } from './icon-button.js'

const Root: FC<{ children?: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return <Popover.Root {...props}>{children}</Popover.Root>
}

const Content: FC<{ children?: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <Popover.Portal>
      <Popover.Content
        className={tw(
          'z-50 w-64 rounded-md border border-gray-200 bg-white p-2 shadow-lg',
          className
        )}
        {...props}
      >
        {children}
      </Popover.Content>
    </Popover.Portal>
  )
}

const Trigger: FC<{
  children?: ReactNode
  label: string
}> = ({ children, label }) => {
  return (
    <Popover.Trigger asChild>
      <IconButton label={label}>{children}</IconButton>
    </Popover.Trigger>
  )
}

const Item: FC<{
  children?: ReactNode
  className?: string
  onClick?: () => void
}> = ({ children, className, ...props }) => {
  return (
    <Popover.Close
      className={tw(
        'block w-full cursor-pointer rounded-md px-2 py-1 text-left text-sm text-gray-700 hover:bg-gray-100',
        className
      )}
      {...props}
    >
      {children}
    </Popover.Close>
  )
}

const Empty: FC<{ children?: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div
      className={tw(
        'block w-full rounded-md px-2 py-1 text-left text-sm text-gray-400',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export const PopoverList = {
  Content,
  Empty,
  Item,
  Root,
  Trigger,
}
