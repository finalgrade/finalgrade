import { Field } from '@repo/ui/components/forms/field/index.js'
import type { FieldCommonProps } from '@repo/ui/components/forms/field/types.js'
import type { FC } from 'react'
import {
  FileUploadInput,
  type FileUploadInputProps,
} from '../inputs/file-upload.js'

export type FileUploadFieldProps = FileUploadInputProps & FieldCommonProps

export const FileUploadField: FC<FileUploadFieldProps> = ({
  label,
  description,
  error,
  orientation = 'vertical',
  className,
  ...props
}) => {
  return (
    <Field.Root orientation={orientation} className={className}>
      <Field.Label>{label}</Field.Label>
      <Field.Description>{description}</Field.Description>
      <Field.Input>
        <FileUploadInput {...props} />
      </Field.Input>
      <Field.Error>{error}</Field.Error>
    </Field.Root>
  )
}
