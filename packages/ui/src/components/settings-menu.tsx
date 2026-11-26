import { Popover } from 'radix-ui'
import type { FC, ReactNode } from 'react'
import { tw } from '../lib/tw.js'
import { IconButton } from './icon-button.js'

export const SettingsMenu: FC<{ children: ReactNode }> & {
  Trigger: typeof Trigger
  Items: typeof Items
  Item: typeof Item
} = ({ children }) => {
  return <Popover.Root>{children}</Popover.Root>
}

const Items: FC<Popover.PopoverContentProps> = ({
  children,
  className,
  ...props
}) => {
  return (
    <Popover.Content
      side="bottom"
      align="end"
      className={tw(
        'z-10 flex min-w-28 flex-col gap-1 rounded-sm border border-gray-300 bg-white p-1 shadow-2xl will-change-[transform,opacity]',
        className
      )}
      {...props}
    >
      {children}
    </Popover.Content>
  )
}

const Item: FC<{
  children: ReactNode
  onClick?: () => void
  className?: string
  disabled?: boolean
}> = ({ children, className, ...props }) => {
  return (
    <Popover.Close
      className={tw(
        'flex cursor-pointer items-center gap-2 rounded-sm p-2 text-left transition-colors hover:bg-gray-200 hover:text-gray-900',
        props.disabled ? 'text-gray-500 cursor-default' : '',
        className
      )}
      disabled={props.disabled}
      {...props}
    >
      {children}
    </Popover.Close>
  )
}

export const Trigger: FC<Popover.PopoverTriggerProps> = ({
  className,
  children,
  ...props
}) => {
  return (
    <Popover.Trigger asChild>
      <IconButton label="Einstellungen" className={tw(className)} {...props}>
        {children}
      </IconButton>
    </Popover.Trigger>
  )
}

SettingsMenu.Trigger = Trigger
SettingsMenu.Items = Items
SettingsMenu.Item = Item
