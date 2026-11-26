import type { Brand } from '@repo/utils'
import { NanoIdSchema } from '@repo/utils'
import type { GradeScale } from '../grade-scale/grade-scale.js'
import type { CalculationConfig } from './calculation-config.js'

export const CalculationSettingIdSchema = NanoIdSchema.transform(
  (id) => id as CalculationSetting['id']
)

export interface CalculationSetting {
  id: Brand<string, 'calculationSetting'>
  displayName: string
  gradeScaleId: GradeScale['id']
  config: CalculationConfig
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
}
