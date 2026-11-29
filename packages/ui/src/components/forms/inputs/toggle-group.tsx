import { ToggleGroup as RadixToggleGroup } from 'radix-ui'
import type { FC } from 'react'
import { tw } from '../../../lib/tw.js'
import { Tooltip } from '../../tooltip.js'

export interface ToggleGroupRootProps {
  className?: string
  disabled?: boolean
  value?: string[]
  onChange?(value: string[]): void
  type: 'single' | 'multiple'
  children?: React.ReactNode
  required?: boolean
}

const ToggleGroupRoot: FC<ToggleGroupRootProps> = ({
  value,
  onChange,
  type,
  className,
  required,
  ...props
}) => {
  const rootClassName = tw('flex flex-wrap gap-2', className)

  if (type === 'single') {
    return (
      <RadixToggleGroup.Root
        className={rootClassName}
        type="single"
        value={value?.[0]}
        onValueChange={(newValue) => {
          if (required && !newValue) {
            return
          }

          if (newValue) {
            onChange?.([newValue])
          } else {
            onChange?.([])
          }
        }}
        {...props}
      />
    )
  }

  return (
    <Tooltip.Root>
      <RadixToggleGroup.Root
        className={rootClassName}
        type="multiple"
        value={value}
        onValueChange={(nextValue) => {
          if (required && (!nextValue || nextValue.length === 0)) {
            return
          }

          onChange?.(nextValue || [])
        }}
        {...props}
      />
    </Tooltip.Root>
  )
}

export type ToggleGroupItemProps = RadixToggleGroup.ToggleGroupItemProps & {
  tooltip?: string
}

const ToggleGroupItem: FC<ToggleGroupItemProps> = ({
  className,
  disabled,
  tooltip,
  ...props
}) => {
  return (
    <Tooltip.Trigger asChild>
      <span>
        <RadixToggleGroup.Item
          className={tw(
            'flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-md border border-gray-300 bg-white p-1 text-sm transition-colors hover:bg-gray-100',
            'data-[state=on]:border-brand-500 data-[state=on]:bg-brand-600 data-[state=on]:text-white',
            disabled ? 'text-gray-500 cursor-default' : '',
            className
          )}
          disabled={disabled}
          {...props}
        />
        <Tooltip.Content>{tooltip}</Tooltip.Content>
      </span>
    </Tooltip.Trigger>
  )
}

export const ToggleGroup = {
  Item: ToggleGroupItem,
  Root: ToggleGroupRoot,
}
