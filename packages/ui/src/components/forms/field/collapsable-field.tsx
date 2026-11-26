import { Collapsible } from 'radix-ui'
import type { FC } from 'react'
import { PiCaretDown } from 'react-icons/pi'
import { tw } from '../../../lib/tw.js'
import { IconButton } from '../../icon-button.js'

interface CollapsibleFieldRootProps {
  children: React.ReactNode
  className?: string
}

const Root: FC<CollapsibleFieldRootProps> = ({ className, ...props }) => (
  <Collapsible.Root
    {...props}
    className={tw('rounded-sm border border-gray-200 p-3', className)}
  />
)

interface CollapsibleFieldContentProps {
  children: React.ReactNode
  className?: string
}

const Content: FC<CollapsibleFieldContentProps> = ({ className, ...props }) => (
  <Collapsible.Content {...props} className={tw('pt-8', className)} />
)

interface CollapsableFieldTriggerProps {
  children: React.ReactNode
  className?: string
}

const Trigger: FC<CollapsableFieldTriggerProps> = ({ className, children }) => (
  <div className="flex items-center justify-between gap-2">
    <div className="w-full">{children}</div>
    <Collapsible.Trigger asChild>
      <IconButton
        className={tw('data-[state=open]:rotate-180', className)}
        label="Ausklappen"
      >
        <PiCaretDown />
      </IconButton>
    </Collapsible.Trigger>
  </div>
)

export const CollapsableField = {
  Content,
  Root,
  Trigger,
}
