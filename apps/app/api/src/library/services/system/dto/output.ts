import { z } from 'zod'

export const CheckForUpdateOutputSchema = z.object({
  available: z.boolean(),
  current: z.string(),
  latest: z.string(),
})

export type CheckForUpdateOutput = z.infer<typeof CheckForUpdateOutputSchema>

export const LicenseOutputSchema = z.object({
  grants: z.object({
    features: z.string().array(),
  }),
  license: z
    .object({
      expiresAt: z.iso.datetime(),
      gracePeriodEndsAt: z.iso.datetime(),
    })
    .nullable(),
  ui: z.object({
    showExpirationWarning: z.boolean(),
    showGracePeriodWarning: z.boolean(),
    showProBadge: z.boolean(),
  }),
})

export type LicenseOutput = z.infer<typeof LicenseOutputSchema>
