import { Tooltip as RadixTooltip } from 'radix-ui'
import type { FC } from 'react'

const Root: FC<RadixTooltip.TooltipProps> = ({ ...props }) => {
  return <RadixTooltip.Root {...props} />
}

const Content: FC<RadixTooltip.TooltipContentProps> = ({
  children,
  ...props
}) => {
  if (!children) {
    return null
  }

  return (
    <RadixTooltip.Portal>
      <RadixTooltip.Content
        className="z-50 rounded-sm bg-gray-800 p-2 text-xs leading-none text-gray-100 shadow-lg will-change-[transform,opacity] select-none data-[state=closed]:animate-fade-out data-[state=delayed-open]:animate-fade-in"
        sideOffset={5}
        {...props}
      >
        {children}
        <RadixTooltip.Arrow className="fill-gray-800" />
      </RadixTooltip.Content>
    </RadixTooltip.Portal>
  )
}

export const Tooltip = {
  Content,
  Root,
  Trigger: RadixTooltip.Trigger,
}
