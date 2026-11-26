import { Picker } from '@repo/ui/components/forms/inputs/picker.js'
import { tw } from '@repo/ui/lib/tw.js'
import { DropdownMenu } from 'radix-ui'
import { type FC, useEffect, useState } from 'react'
import { PiCheck } from 'react-icons/pi'
import { WRAPPER_CLASSNAME } from '../shared.js'
import { BulkActionBarButton } from './button.js'

export interface ActionButtonProps {
  className?: string
  children?: React.ReactNode
}

export const ActionButtons: FC<ActionButtonProps> = ({
  className,
  children,
  ...props
}) => {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <BulkActionBarButton className={tw(className)}>
          Aktionen
        </BulkActionBarButton>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className={tw(WRAPPER_CLASSNAME, 'overflow-hidden')}
          sideOffset={5}
          align="start"
        >
          <DropdownMenu.Arrow className="fill-gray-900" />
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

const ACTION_ITEM_CLASSNAME = tw(
  'flex cursor-pointer items-center gap-2 overflow-hidden p-3 font-normal transition-colors last:border-0'
)

export interface ActionItemProps {
  className?: string
  children?: React.ReactNode
  onClick?: () => void
  icon: React.ReactNode
}

const ActionItem: FC<ActionItemProps> = ({
  className,
  children,
  onClick,
  icon,
  ...props
}) => {
  return (
    <DropdownMenu.Item
      className={tw(ACTION_ITEM_CLASSNAME, className)}
      {...props}
    >
      {icon}
      {children}
    </DropdownMenu.Item>
  )
}

export const ActionItemButton: FC<ActionItemProps> = ({
  className,
  children,
  onClick,
  ...props
}) => {
  return (
    <ActionItem
      className={tw('hover:bg-gray-800', className)}
      onClick={onClick}
      {...props}
    >
      {children}
    </ActionItem>
  )
}

export interface ActionItemSelectProps
  extends Omit<ActionItemProps, 'onClick'> {
  onSelect: (value: string) => void
  options: { label: string; value: string }[]
}

export const ActionItemSelect: FC<ActionItemSelectProps> = ({
  className,
  children,
  onSelect: onClick,
  options,
  ...props
}) => {
  const [value, setValue] = useState(options[0].value)

  useEffect(() => {
    setValue(options[0].value)
  }, [options])

  return (
    <div className={tw(ACTION_ITEM_CLASSNAME, className)} {...props}>
      {children}
      <Picker
        options={options}
        value={value}
        onChange={(nextValue) => {
          if (nextValue) {
            setValue(nextValue)
          }
        }}
      />

      <DropdownMenu.Item
        className="cursor-pointer rounded-sm bg-gray-800 p-2 text-brand-500 transition-colors hover:bg-gray-700"
        onClick={() => onClick(value)}
      >
        <PiCheck />
      </DropdownMenu.Item>
    </div>
  )
}
