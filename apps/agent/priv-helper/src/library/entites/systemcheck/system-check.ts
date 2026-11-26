import z from 'zod'
import { SystemCheckTypeSchema } from './check-types.js'

const SystemCheckStatusSchema = z.enum([
  'pass', // the check has passed
  'warning', // the check has found a deviation that does not immediately violate a security guarantee
  'fail', // the check has found a deviation that violates a security guarantee or an operational requirement
  'error', // the check could not be executed due to a technical error. This is not equivalent to a negative test result.
  'not_applicable', // the check is not applicable for this system or configuration
])

export type SystemCheckStatus = z.infer<typeof SystemCheckStatusSchema>

export const SystemCheckSeveritySchema = z.enum(['info', 'low', 'high'])

export type SystemCheckSeverity = z.infer<typeof SystemCheckSeveritySchema>

export const SystemCheckSchema = SystemCheckTypeSchema.and(
  z.object({
    message: z.string().min(1).max(2_048),
    severity: SystemCheckSeveritySchema,
    statusCategory: SystemCheckStatusSchema,
  })
)

export type SystemCheck = z.infer<typeof SystemCheckSchema>
