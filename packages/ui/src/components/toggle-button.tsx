import { Toggle as RadixToggle } from 'radix-ui'
import type { FC, ReactNode } from 'react'

export const ToggleButton: FC<{
  pressed: boolean
  onPressedChange: (pressed: boolean) => void
  children: ReactNode
}> = ({ pressed, onPressedChange, children }) => {
  return (
    <RadixToggle.Root
      type="button"
      pressed={pressed}
      onPressedChange={onPressedChange}
      className="flex cursor-pointer items-center justify-center rounded-sm border border-gray-300 p-2 transition-colors hover:bg-gray-100 disabled:cursor-default data-[state=on]:text-brand-500"
    >
      {children}
    </RadixToggle.Root>
  )
}
