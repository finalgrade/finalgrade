import z from 'zod'

export const GrantsOutputSchema = z.object({
  maxTenants: z.number().int().positive(),
})

export type GrantsOutput = z.infer<typeof GrantsOutputSchema>
