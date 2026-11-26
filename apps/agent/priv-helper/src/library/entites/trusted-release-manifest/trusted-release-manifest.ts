import type { ReleaseManifestSchema } from '@repo/release-manifest'
import type z from 'zod'

export interface TrustedReleaseManifest {
  acceptedAt: Date
  highestAcceptedSequence: number
  manifest: z.infer<typeof ReleaseManifestSchema.currentSchema>
}
