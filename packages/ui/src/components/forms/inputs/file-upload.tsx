import {
  FileUpload as ArkFileUpload,
  type FileUploadFileMimeType,
} from '@ark-ui/react/file-upload'
import type { FC } from 'react'
import { PiFileArrowUpDuotone } from 'react-icons/pi'
import { tw } from '../../../lib/tw.js'

export interface FileUploadDropzoneProps {
  onFileAccept?: ArkFileUpload.RootProps['onFileAccept']
  maxFiles?: ArkFileUpload.RootProps['maxFiles']
  accept: FileUploadFileMimeType[]
  className?: string
  children?: React.ReactNode
  isUploading?: boolean
}

export const FileUploadDropzone: FC<FileUploadDropzoneProps> = ({
  children,
  className,
  accept,
  isUploading,
  ...props
}) => {
  const acceptedFileTypesString = accept
    .map((type) => {
      return type.split('/')[1]
    })
    .join(', ')

  return (
    <ArkFileUpload.Root disabled={isUploading} {...props}>
      <ArkFileUpload.Dropzone
        className={tw(
          'flex h-60 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 transition-colors hover:bg-gray-100',
          'group data-dragging:border-brand-500 data-dragging:bg-brand-100 data-dragging:text-brand-500',
          className
        )}
      >
        {isUploading ? (
          <div className="animate-pulse">Lädt hoch</div>
        ) : (
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="">
              <PiFileArrowUpDuotone className="text-4xl text-gray-700" />
            </div>
            <div className="font-medium text-gray-600">
              <ArkFileUpload.Label>
                Ziehe eine Datei hierher oder
              </ArkFileUpload.Label>{' '}
              <ArkFileUpload.Trigger className="cursor-pointer text-brand-500 hover:text-brand-400">
                klicke hier um eine Datei auszuwählen
              </ArkFileUpload.Trigger>
            </div>
            <p className="text-gray-500 group-data-dragging:invisible">
              Erlaubte Datei-Typen: {acceptedFileTypesString}
            </p>
          </div>
        )}
      </ArkFileUpload.Dropzone>
      <ArkFileUpload.HiddenInput />
    </ArkFileUpload.Root>
  )
}
