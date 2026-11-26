import { tw } from '@repo/ui/lib/tw.js'
import type { FC, ReactNode } from 'react'

export const Paper: FC<{ children?: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div
      className={tw(
        'rounded-sm border border-gray-100 bg-gray-300 p-2 text-xs font-medium text-gray-700 shadow-sm',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
