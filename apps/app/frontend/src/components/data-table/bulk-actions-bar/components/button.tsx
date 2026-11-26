import { tw } from '@repo/ui/lib/tw.js'
import type { FC } from 'react'
import { ITEM_CLASSNAME } from '../shared.js'

export interface BulkActionBarButtonProps {
  className?: string
  children?: React.ReactNode
  onClick?: () => void
  icon?: React.ReactNode
  disabled?: boolean
}

export const BulkActionBarButton: FC<BulkActionBarButtonProps> = ({
  className,
  icon,
  children,
  ...props
}) => {
  return (
    <button
      className={tw(
        ITEM_CLASSNAME,
        'flex cursor-pointer items-center font-normal transition-colors hover:bg-gray-800',
        className
      )}
      {...props}
    >
      {icon && <span className="mr-2 inline-block">{icon}</span>}
      {children}
    </button>
  )
}
