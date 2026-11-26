import { z } from 'zod'
import { SnapshotIdSchema } from '#api/library/entites/snapshot/snapshot.js'

export const SnapshotOutputSchema = z.object({
  createdAt: z.string(),
  description: z.string(),
  id: SnapshotIdSchema,
})

export type SnapshotOutput = z.infer<typeof SnapshotOutputSchema>

export const RestoreSnapshotOutputSchema = z.object({
  restarted: z.boolean(),
})

export type RestoreSnapshotOutput = z.infer<typeof RestoreSnapshotOutputSchema>
