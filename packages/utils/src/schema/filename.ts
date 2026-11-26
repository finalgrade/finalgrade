import filenamify from 'filenamify/browser'
import z from 'zod'

export const FileNameSchema = z
  .string()
  .min(1, 'File name cannot be empty')
  .refine((content) => {
    return filenamify(content)
  }, 'Invalid file name')
