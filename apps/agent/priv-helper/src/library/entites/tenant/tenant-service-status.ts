import z from 'zod'

export const ServiceStateSchema = z.enum([
  'starting',
  'running',
  'stopping',
  'stopped',
  'failed',
  'unknown',
])

export type ServiceState = z.infer<typeof ServiceStateSchema>

export const SystemdPropertiesSchema = z
  .object({
    ActiveState: z.string(),
    LoadState: z.string(),
    Result: z.string(),
    SubState: z.string(),
  })
  .strict()

export type SystemdProperties = z.infer<typeof SystemdPropertiesSchema>

export interface TenantServiceStatus {
  serviceExists: boolean
  observedState: ServiceState
  systemd: SystemdProperties | null
  observedAt: string
}
