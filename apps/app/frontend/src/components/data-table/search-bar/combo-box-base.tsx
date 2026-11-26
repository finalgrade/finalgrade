import { ScrollArea } from '@repo/ui/components/scroll-area.js'
import { tw } from '@repo/ui/lib/tw.js'
import type { FC } from 'react'
import {
  ComboBox as Combo,
  type ContentProps,
  type ControlProps,
  type EmptyProps,
  type InputProps,
  type ItemProps,
  type RootProps,
} from './combo.js'

export const Root: FC<RootProps> = ({ className, ...rest }) => {
  return <Combo.Root className={tw('w-full', className)} {...rest} />
}

export const Control: FC<ControlProps> = ({ className, ...rest }) => {
  return (
    <Combo.Control
      className={tw('border-0 p-0 text-gray-500 outline-0', className)}
      {...rest}
    />
  )
}

export const Input: FC<InputProps> = ({ className, ...rest }) => {
  return (
    <Combo.Input
      className={tw(
        'min-w-1 border-0 p-0 text-gray-500 outline-0 transition-colors',
        'focus:text-gray-900',
        'placeholder:text-gray-400',
        className
      )}
      {...rest}
    />
  )
}

export const Content: FC<ContentProps> = ({ className, children, ...rest }) => {
  return (
    <Combo.Content
      className={tw(
        'z-10 min-w-50 overflow-hidden overscroll-contain rounded-md border border-gray-200 bg-white text-sm leading-none shadow-2xl',
        className
      )}
      {...rest}
    >
      <ScrollArea.Root className="">
        <ScrollArea.Viewport className="max-h-80">
          {children}
        </ScrollArea.Viewport>
      </ScrollArea.Root>
    </Combo.Content>
  )
}

export const Item: FC<ItemProps> = ({
  className,
  children,
  value,
  ...rest
}) => {
  return (
    <Combo.Item
      className={tw(
        'flex cursor-pointer items-center justify-between gap-10 p-2 font-medium data-highlighted:bg-gray-100',
        className
      )}
      value={value}
      {...rest}
    >
      {children}
    </Combo.Item>
  )
}

export const Empty: FC<EmptyProps> = ({ className, ...rest }) => {
  return (
    <Combo.Empty className={tw('p-2 text-gray-500', className)} {...rest} />
  )
}

export const ComboBoxBase = {
  Content,
  Control,
  Empty,
  Input,
  Item,
  Root,
}
