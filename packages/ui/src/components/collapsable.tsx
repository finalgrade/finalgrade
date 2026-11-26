import { Collapsible as RadixCollapsible } from 'radix-ui'
import type { FC } from 'react'
import { PiCaretDown } from 'react-icons/pi'
import { tw } from '../lib/tw.js'
import { IconButton } from './icon-button.js'

interface CollapsibleRootProps {
  children: React.ReactNode
  className?: string
}

const Root: FC<CollapsibleRootProps> = ({ className, ...props }) => (
  <RadixCollapsible.Root {...props} className={tw('rounded-sm', className)} />
)

interface CollapsibleContentProps {
  children: React.ReactNode
  className?: string
}

const Content: FC<CollapsibleContentProps> = ({ className, ...props }) => (
  <RadixCollapsible.Content {...props} className={tw('', className)} />
)

interface CollapsableFieldTriggerProps {
  children: React.ReactNode
  className?: string
}

const Trigger: FC<CollapsableFieldTriggerProps> = ({ className, children }) => (
  <div className="flex items-center justify-between gap-2">
    <h2 className="font-medium">{children}</h2>
    <RadixCollapsible.Trigger asChild>
      <IconButton
        className={tw('data-[state=open]:rotate-180', className)}
        label="Ausklappen"
      >
        <PiCaretDown />
      </IconButton>
    </RadixCollapsible.Trigger>
  </div>
)

export const Collapsable = {
  Content,
  Root,
  Trigger,
}
