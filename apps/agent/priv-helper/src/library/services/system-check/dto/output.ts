import z from 'zod'
import { SystemCheckSchema } from '#priv-helper/library/entites/systemcheck/system-check.js'

export const SystemCheckOutputSchema = z.object({
  checks: z.array(SystemCheckSchema).min(1).max(10_000),
  durationMs: z.number().int().min(0),
  overallStatus: z.enum(['healthy', 'degraded', 'unhealthy']),
  summary: z.object({
    errors: z.number().int().min(0),
    failed: z.number().int().min(0),
    high: z.number().int().min(0),
    info: z.number().int().min(0),
    low: z.number().int().min(0),
    notApplicable: z.number().int().min(0),
    passed: z.number().int().min(0),
    total: z.number().int().min(0),
    warnings: z.number().int().min(0),
  }),
  version: z.literal('1'),
})

export type SystemCheckOutput = z.infer<typeof SystemCheckOutputSchema>
