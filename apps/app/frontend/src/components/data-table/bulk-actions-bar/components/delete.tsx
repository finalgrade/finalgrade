import { tw } from '@repo/ui/lib/tw.js'
import type { FC } from 'react'
import { PiTrash } from 'react-icons/pi'
import { BulkActionBarButton, type BulkActionBarButtonProps } from './button.js'

export const BulkActionBarDelete: FC<BulkActionBarButtonProps> = ({
  className,
  children,
  ...props
}) => {
  return (
    <BulkActionBarButton
      className={tw('text-orange-400', className)}
      icon={<PiTrash />}
      {...props}
    >
      {children || 'löschen'}
    </BulkActionBarButton>
  )
}
