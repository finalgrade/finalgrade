import {
  FileUploadDropzone,
  type FileUploadDropzoneProps,
} from '@repo/ui/components/forms/inputs/file-upload.js'
import { type FC, useTransition } from 'react'
import { trpc } from '@/api/adapters/trpc.js'
import { uploadCollection } from '@/api/db/upload.js'

export const DropZone: FC<{
  accepted: FileUploadDropzoneProps['accept']
  className?: string
}> = ({ accepted, className }) => {
  const [isUploading, startUpload] = useTransition()

  return (
    <FileUploadDropzone
      accept={accepted}
      className={className}
      onFileAccept={({ files }) => {
        startUpload(async () => {
          const formData = new FormData()
          files.forEach((file) => {
            formData.append('file', file)
          })

          await trpc.uploads.create.mutate(formData)

          await uploadCollection.utils.refetch()
        })
      }}
      isUploading={isUploading}
    />
  )
}
