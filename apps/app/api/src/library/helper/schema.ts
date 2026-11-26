import z from 'zod'

export const createFormDataFileSchema = (allowedMimeTypes: string[]) => {
  return z
    .instanceof(File, {
      error:
        'Expected a File object. Please ensure you are sending the file correctly as form data.',
    })
    .refine((file) => {
      if (!(file instanceof Blob)) {
        return false
      }
      return true
    }, 'File is not a valid Blob')
    .refine((file) => {
      return allowedMimeTypes.includes(file.type)
    }, 'Invalid file type')
}

export const FormDataSchema: z.ZodType<FormData> = z.custom<FormData>(
  (value): value is FormData => value instanceof FormData,
  {
    message: 'Expected FormData',
  }
)

export const toIsoDateString = (date: Date): string => {
  return date.toISOString().split('T')[0] as string
}

// ISO date string YYYY-MM-DD
export const IsoDateSchema = z.preprocess((value) => {
  if (!value) {
    return ''
  }

  return toIsoDateString(new Date(value as string))
}, z.iso.date())

export type IsoDate = z.infer<typeof IsoDateSchema>
