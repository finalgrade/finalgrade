import { NameSchema } from '@repo/utils'
import z from 'zod'
import { UploadIdSchema } from '#api/library/entites/uploads/upload.js'
import { createFormDataFileSchema } from '#api/library/helper/schema.js'
import {
  ALLOWED_FILE_COUNT,
  AllowedMimetypeSchema,
  ImageSizeSchema,
} from '../const.js'

export const FormDataFileSchema = createFormDataFileSchema(
  AllowedMimetypeSchema.options
)

export const UploadInputSchema = z.object({
  files: FormDataFileSchema.array().max(
    ALLOWED_FILE_COUNT,
    `You can upload up to ${ALLOWED_FILE_COUNT} files at once`
  ),
})

export type UploadInput = z.infer<typeof UploadInputSchema>

export const UpdateUploadInputSchema = z.object({
  displayName: NameSchema,
  id: UploadIdSchema,
})

export type UpdateUploadInput = z.infer<typeof UpdateUploadInputSchema>

export const GetFileInputSchema = z.object({
  id: UploadIdSchema,
  imageSize: ImageSizeSchema,
})

export type GetFileInput = z.infer<typeof GetFileInputSchema>
