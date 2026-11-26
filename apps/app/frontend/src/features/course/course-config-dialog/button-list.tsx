import { tw } from '@repo/ui/lib/tw.js'
import { ToggleGroup } from 'radix-ui'
import type { FC } from 'react'

const Root: FC<{
  className?: string
  children: React.ReactNode
  value: string
  onValueChange: (value: string) => void
}> = ({ className, ...props }) => {
  return (
    <ToggleGroup.Root
      {...props}
      type="single"
      className={tw('h-full space-y-2 p-2', className)}
    />
  )
}

const Item: FC<{
  className?: string
  children: React.ReactNode
  value: string
}> = ({ className, ...props }) => {
  return (
    <ToggleGroup.Item
      {...props}
      className={tw(
        'block w-full cursor-pointer rounded-lg p-2 text-left font-medium text-gray-700 transition-colors hover:bg-gray-100',
        'data-[state=on]:bg-gray-100 data-[state=on]:text-gray-900',
        className
      )}
    />
  )
}

export const ButtonList = {
  Item,
  Root,
}
