import { type Brand, NanoIdSchema } from '@repo/utils'
import z from 'zod'

export type SnapshotId = Brand<string, 'snapshot'>
export const SnapshotIdSchema = NanoIdSchema.transform(
  (value) => value as SnapshotId
)

export const SnapshotSchema = z.object({
  createdAt: z.iso.datetime(),
  description: z.string(),
  filePath: z.string(),
  id: SnapshotIdSchema,
})

export type Snapshot = z.infer<typeof SnapshotSchema>
