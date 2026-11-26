import { Accordion as ArkAccordion } from '@ark-ui/react'
import { tw } from '@repo/ui/lib/tw.js'
import type { FC, ReactNode } from 'react'
import { PiCaretDown } from 'react-icons/pi'

const Root: FC<{ children?: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <ArkAccordion.Root multiple className={tw('w-full', className)} {...props}>
      {children}
    </ArkAccordion.Root>
  )
}

const Item: FC<{ children?: ReactNode; className?: string; value: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <ArkAccordion.Item
      className={tw(
        'border-b border-gray-300 last:border-0 dark:border-gray-800',
        className
      )}
      {...props}
    >
      {children}
    </ArkAccordion.Item>
  )
}

const Trigger: FC<{
  children?: ReactNode
  className?: string
}> = ({ children, className, ...props }) => {
  return (
    <ArkAccordion.ItemTrigger
      className={tw(
        'flex w-full cursor-pointer items-center justify-between gap-6 py-3 text-left font-medium',
        className
      )}
    >
      {children}
      <ArkAccordion.ItemIndicator className="transition-transform data-[state=open]:rotate-180">
        <PiCaretDown className="text-gray-500" />
      </ArkAccordion.ItemIndicator>
    </ArkAccordion.ItemTrigger>
  )
}

const Content: FC<{
  children?: ReactNode
  className?: string
}> = ({ children, className, ...props }) => {
  return (
    <ArkAccordion.ItemContent
      className={tw('pb-6 text-gray-500', className)}
      {...props}
    >
      {children}
    </ArkAccordion.ItemContent>
  )
}

export const Accordion = {
  Content,
  Item,
  Root,
  Trigger,
}
