import type { Upload } from '@repo/api/library/entites/uploads/upload.js'
import type { AllowedMimetype } from '@repo/api/library/services/uploads/const.js'
import { Button } from '@repo/ui/components/button.js'
import { Dialog } from '@repo/ui/components/dialog/index.js'
import { ScrollArea } from '@repo/ui/components/scroll-area.js'
import type { FC } from 'react'
import { Header } from '@/components/header.jsx'
import { UploadDetail } from './detail.js'
import { DropZone } from './drop-zone.js'
import { useFileUploadDialog } from './hook.js'
import { UploadList } from './list.js'

export interface FileUploadDialogProps {
  acceptedMimeTypes: AllowedMimetype[]
  onSelect: (uploadId: Upload['id']) => void
}

export const FileUploadDialog: FC<FileUploadDialogProps> = ({
  acceptedMimeTypes,
  onSelect,
}) => {
  const isOpen = useFileUploadDialog((state) => {
    return state.isOpen
  })

  const selectedItemId = useFileUploadDialog((state) => {
    return state.props?.selectedItemId || null
  })

  return (
    <Dialog.Root isOpen={isOpen} onOpenChange={useFileUploadDialog.close}>
      <Dialog.Overlay>
        <Dialog.Content>
          <Header.Root>
            <Header.Row>
              <Header.Items>
                <div>
                  <Header.Title>
                    <Dialog.Title>Datei Upload</Dialog.Title>
                  </Header.Title>
                  <Header.Subline>
                    <Dialog.Description>
                      Wähle eine Datei aus deinen Uploads oder lade eine neue
                      Datei hoch.
                    </Dialog.Description>
                  </Header.Subline>
                </div>
              </Header.Items>
              <Header.Items>
                <Dialog.Close />
              </Header.Items>
            </Header.Row>
          </Header.Root>

          <main className="flex h-full overflow-hidden">
            <div className="flex flex-col overflow-hidden md:w-3/5">
              <div className="p-4">
                <DropZone accepted={acceptedMimeTypes} />
              </div>
              <div className="flex-1 overflow-hidden">
                <UploadList />
              </div>
            </div>
            <div className="hidden w-2/5 overflow-hidden md:block">
              <ScrollArea.Root className="">
                <ScrollArea.Viewport className="p-4">
                  <UploadDetail />
                </ScrollArea.Viewport>
              </ScrollArea.Root>
            </div>
          </main>

          <footer className="flex items-center justify-end gap-2 p-4">
            <Button
              onClick={() => {
                if (!selectedItemId) {
                  return
                }
                onSelect(selectedItemId)
              }}
              disabled={!selectedItemId}
            >
              auswählen
            </Button>
          </footer>
        </Dialog.Content>
      </Dialog.Overlay>
    </Dialog.Root>
  )
}
