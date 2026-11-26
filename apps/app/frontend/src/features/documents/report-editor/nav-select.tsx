import { Select as RadixSelect } from 'radix-ui'
import type { FC } from 'react'
import { PiCheckBold } from 'react-icons/pi'

const Root: FC<{
  onChange: (value: string) => void
  children: React.ReactNode
  value: string
}> = ({ onChange, children, value }) => {
  return (
    <RadixSelect.Root onValueChange={onChange} value={value} required>
      {children}
    </RadixSelect.Root>
  )
}

const Content: FC<{
  children: React.ReactNode
}> = ({ children }) => {
  return (
    <RadixSelect.Portal>
      <RadixSelect.Content
        position="popper"
        side="bottom"
        align="center"
        className="z-10 flex max-h-84 flex-col gap-1 overflow-hidden rounded-md border border-gray-200 bg-white p-1 shadow-lg outline-0 will-change-transform"
      >
        <RadixSelect.Viewport>{children}</RadixSelect.Viewport>
        <RadixSelect.Arrow className="fill-white" />
      </RadixSelect.Content>
    </RadixSelect.Portal>
  )
}

const Item: FC<{
  children: React.ReactNode
  value: string
}> = ({ children, ...props }) => {
  return (
    <RadixSelect.Item
      className="relative flex cursor-pointer items-center gap-2 rounded-sm p-2 pr-10 text-sm outline-0 transition-colors data-highlighted:bg-gray-100"
      {...props}
    >
      {children}
      <RadixSelect.ItemIndicator className="absolute right-2 text-brand-600">
        <PiCheckBold />
      </RadixSelect.ItemIndicator>
    </RadixSelect.Item>
  )
}

export const NavSelect = {
  Content,
  Item,
  Root,
  Trigger: RadixSelect.Trigger,
}
