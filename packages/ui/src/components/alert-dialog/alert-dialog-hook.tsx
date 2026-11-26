import { createDialog } from '../../lib/create-dialog.js'

export interface AlertDialogProps {
  title: string
  description: string
  confirmText?: string
  abortText?: string
  onDiscard?: () => void
  onConfirm?: () => void
  onAbort?: () => void
}

export const useAlertDialog = createDialog<AlertDialogProps>()
