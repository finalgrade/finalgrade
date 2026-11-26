import { type Brand, createNanoId, NanoIdSchema } from '@repo/utils'
import z from 'zod'

export type BackupId = Brand<string, 'BackupId'>

// schema: yyyy.mm.dd_<nanoid>
export const BackupIdSchema = z
  .string()
  .refine(
    (value) => {
      const [datePart, nanoIdPart] = value.split('_')

      if (!datePart || !nanoIdPart) {
        return false
      }

      const dateRegex = /^\d{4}\.\d{2}\.\d{2}$/
      if (!dateRegex.test(datePart)) {
        return false
      }

      return NanoIdSchema.safeParse(nanoIdPart).success
    },
    {
      message: 'Invalid backup ID format. Expected format: yyyy.mm.dd_<nanoid>',
    }
  )
  .transform((value) => value as BackupId)

export const createBackupId = (date: Date = new Date()): BackupId => {
  const formattedDate = date.toISOString().split('T')[0].replace(/-/g, '.')
  const nanoId = NanoIdSchema.parse(NanoIdSchema.parse(createNanoId<string>()))
  return `${formattedDate}_${nanoId}` as BackupId
}
