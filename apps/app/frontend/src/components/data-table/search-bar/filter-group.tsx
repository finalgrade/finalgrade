import { tw } from '@repo/ui/lib/tw.js'
import type { FC } from 'react'

const Root: FC<{
  className?: string
  children?: React.ReactNode
  isHighlighted?: boolean
  ref?: React.Ref<HTMLDivElement>
  tabIndex?: number
  onBlur?: React.FocusEventHandler<HTMLDivElement>
}> = ({ className, isHighlighted, ...props }) => {
  return (
    <div
      className={tw(
        'flex items-stretch gap-2 rounded-sm border border-gray-200 px-2 py-1',
        'focus:outline-none',
        isHighlighted && 'border-brand-500',
        className
      )}
      tabIndex={-1}
      {...props}
    />
  )
}

export const FilterGroup = {
  Root,
}
