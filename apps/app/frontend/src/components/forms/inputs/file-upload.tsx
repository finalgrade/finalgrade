import type { Upload } from '@repo/api/library/entites/uploads/upload.js'
import {
  type AllowedMimetype,
  AllowedPixelImageMimetypeSchema,
} from '@repo/api/library/services/uploads/const.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import type { FC } from 'react'
import { PiTrashBold } from 'react-icons/pi'
import { Image } from '@/components/image.js'
import { useFileUploadDialog } from '@/features/uploads/file-upload-dialog/hook.js'
import { FileUploadDialog } from '@/features/uploads/file-upload-dialog/index.js'

export interface FileUploadInputProps {
  id?: string
  value: Upload['id'] | null
  onChange?: (uploadId: Upload['id'] | null) => void
  acceptedMimeTypes: AllowedMimetype[]
  disabled?: boolean
}

export const FileUploadInput: FC<FileUploadInputProps> = ({
  id,
  value: uploadId,
  onChange,
  disabled,
}) => {
  return (
    <div>
      <Image.Root
        id={id}
        uploadId={uploadId || undefined}
        className="relative size-30 overflow-hidden rounded-lg border border-gray-200 bg-gray-50"
      >
        <Image.Image className="size-full object-cover" />
        <Image.Fallback asChild>
          <button
            type="button"
            className="size-full cursor-pointer"
            onClick={() => {
              useFileUploadDialog.open({
                highlightedItemId: uploadId,
                searchTerm: '',
                selectedItemId: uploadId,
              })
            }}
            disabled={disabled}
          >
            Datei auswählen
          </button>
        </Image.Fallback>
        <Image.Loading>Bild wird geladen...</Image.Loading>

        <Image.Success className="absolute top-2 right-2 flex items-center justify-center text-black/80">
          <IconButton
            label="Löschen"
            onClick={(e) => {
              e.stopPropagation()
              onChange?.(null)
            }}
          >
            <PiTrashBold />
          </IconButton>
        </Image.Success>
      </Image.Root>

      <FileUploadDialog
        acceptedMimeTypes={AllowedPixelImageMimetypeSchema.options}
        onSelect={(nextUploadId) => {
          onChange?.(nextUploadId)
          useFileUploadDialog.close()
        }}
      />
    </div>
  )
}
