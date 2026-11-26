import { AlertDialog as RadixAlertDialog } from 'radix-ui'
import { PiX } from 'react-icons/pi'
import { fixRadixAutoFocus } from '../../lib/fix-radix-autofocus.js'
import { tw } from '../../lib/tw.js'
import { Button } from '../button.js'
import { IconButton } from '../icon-button.js'
import { type AlertDialogProps, useAlertDialog } from './alert-dialog-hook.js'

export const showAlertDialog = (config: AlertDialogProps) => {
  return new Promise<void>((resolve) => {
    const onConfirm = async () => {
      if (config.onConfirm) {
        await Promise.resolve(config.onConfirm())
      }
      resolve()
    }

    useAlertDialog.open({ ...config, onConfirm })
  })
}

export const AlertDialog = () => {
  const isOpen = useAlertDialog((s) => s.isOpen)
  const title = useAlertDialog((s) => s.props?.title || '')
  const description = useAlertDialog((s) => s.props?.description || '')
  const confirmText = useAlertDialog((s) => s.props?.confirmText || '')
  const onAbort = useAlertDialog((s) => s.props?.onAbort || '')
  const onConfirm = useAlertDialog((s) => s.props?.onConfirm || '')
  const onDiscard = useAlertDialog((s) => s.props?.onDiscard || '')

  return (
    <RadixAlertDialog.Root
      open={isOpen}
      onOpenChange={() => useAlertDialog.close()}
    >
      <RadixAlertDialog.Portal>
        <RadixAlertDialog.Overlay className="fixed inset-0 z-50 bg-black/30 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
        <RadixAlertDialog.Content
          className={tw(
            'fixed top-1/2 left-1/2 z-50 flex max-h-[85vh] w-md -translate-1/2 flex-col space-y-3 overflow-hidden rounded-lg border border-gray-300 bg-white shadow-2xl outline-0',
            'data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in'
          )}
          onOpenAutoFocus={fixRadixAutoFocus}
        >
          <header className="flex items-center justify-between p-4 pb-0">
            <RadixAlertDialog.Title className="text-xl">
              {title}
            </RadixAlertDialog.Title>

            <RadixAlertDialog.Cancel asChild>
              <IconButton
                label="schließen"
                onClick={() => {
                  if (onAbort) {
                    onAbort()
                  }
                }}
              >
                <PiX />
              </IconButton>
            </RadixAlertDialog.Cancel>
          </header>

          <RadixAlertDialog.Description className="px-4 text-gray-500">
            {description}
          </RadixAlertDialog.Description>

          <footer className="flex justify-end gap-2 border-t border-gray-200 bg-gray-200/30 p-2">
            <RadixAlertDialog.Cancel asChild>
              <Button
                variant="link"
                onClick={() => {
                  if (onDiscard) {
                    onDiscard()
                  }
                }}
              >
                verwerfen
              </Button>
            </RadixAlertDialog.Cancel>
            <RadixAlertDialog.Action
              asChild
              onClick={() => {
                if (onConfirm) {
                  onConfirm()
                }
              }}
            >
              <Button variant="gray">{confirmText || 'speichern'}</Button>
            </RadixAlertDialog.Action>
          </footer>
        </RadixAlertDialog.Content>
      </RadixAlertDialog.Portal>
    </RadixAlertDialog.Root>
  )
}
