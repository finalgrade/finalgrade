import { tw } from 'finalgrade/studio'
import type { FC } from 'react'

export const Grade: FC<{ value: string; className?: string }> = ({
  value,
  className,
  ...props
}) => {
  const gradeIsLarge = value.length > 3

  return (
    <div
      className={tw(
        'flex h-7 min-w-34 flex-none items-center justify-center rounded-xs bg-gray-200 font-medium text-nowrap',
        gradeIsLarge && 'text-sm',
        className
      )}
      {...props}
    >
      {value}
    </div>
  )
}
