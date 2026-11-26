import { Separator as SeparatorPrimitive } from 'radix-ui'
import type { FC } from 'react'
import { tw } from '../../../lib/tw.js'

export const Separator: FC<SeparatorPrimitive.SeparatorProps> = ({
  className,
  orientation = 'horizontal',
  decorative = true,
  ...props
}) => {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={tw(
        'shrink-0 bg-gray-100 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px',
        className
      )}
      {...props}
    />
  )
}
