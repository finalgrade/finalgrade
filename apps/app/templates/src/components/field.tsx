import { tw } from 'finalgrade/studio'
import type { FC, ReactNode } from 'react'

const Root: FC<{
  children?: ReactNode
  className?: string
  orientation?: 'horizontal' | 'vertical'
}> = ({ children, className, orientation = 'horizontal', ...props }) => {
  return (
    <dl
      className={tw(
        orientation === 'horizontal'
          ? 'flex gap-2 items-start'
          : 'flex flex-col gap-1',

        className
      )}
      {...props}
    >
      {children}
    </dl>
  )
}

const Label: FC<{ children?: ReactNode; className?: string }> = ({
  children,
  className,
  ...props
}) => {
  return (
    <dt
      className={tw('shrink-0 flex-nowrap text-gray-600', className)}
      {...props}
    >
      {children}
    </dt>
  )
}

const Content: FC<{
  children?: ReactNode
  className?: string
  showBorder?: boolean
}> = ({ children, className, showBorder, ...props }) => {
  return (
    <dd
      className={tw(
        'min-h-lh',
        showBorder && 'border-b min-w-20 border-gray-400',
        className
      )}
      {...props}
    >
      {children}
    </dd>
  )
}

export const Field = {
  Content,
  Label,
  Root,
}
