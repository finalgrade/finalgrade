import z from 'zod'
import { SnapshotIdSchema } from '#api/library/entites/snapshot/snapshot.js'

export const CreateSnapshotInputSchema = z.object({
  description: z.string(),
})

export type CreateSnapshotInput = z.infer<typeof CreateSnapshotInputSchema>

export const UpdateSnapshotInputSchema = z.object({
  description: z.string(),
  id: SnapshotIdSchema,
})

export type UpdateSnapshotInput = z.infer<typeof UpdateSnapshotInputSchema>
