import { Dialog } from '@repo/ui/components/dialog/index.js'
import type { FC } from 'react'

export const ImporterDialog: FC<{
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  children?: React.ReactNode
}> = ({ isOpen, onOpenChange, children }) => {
  return (
    <Dialog.Root isOpen={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Overlay>
        <Dialog.Content size="full" autoFocus={false}>
          {children}
        </Dialog.Content>
      </Dialog.Overlay>
    </Dialog.Root>
  )
}
