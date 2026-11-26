import { BackupIdSchema } from '@repo/priv-helper/library/entites/backup/backup-id.js'
import { CalVerSchema } from '@repo/utils'
import { z } from 'zod'

export const BackupOutputSchema = z.object({
  appVersion: CalVerSchema,
  createdAt: z.iso.datetime(),
  id: BackupIdSchema,
  location: z.enum(['local', 's3']),
})

export type BackupOutput = z.infer<typeof BackupOutputSchema>
