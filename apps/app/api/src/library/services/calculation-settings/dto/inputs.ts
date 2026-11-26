import { NameSchema } from '@repo/utils'
import { z } from 'zod'
import { CalculationConfigSchema } from '#api/library/entites/calculation-settings/calculation-config.js'
import { CalculationSettingIdSchema } from '#api/library/entites/calculation-settings/calculation-settings.js'
import { GradeScaleIdSchema } from '#api/library/entites/grade-scale/grade-scale.js'

export const UpsertCalculationSettingsInputSchema = z.object({
  config: CalculationConfigSchema,
  displayName: NameSchema,
  gradeScaleId: GradeScaleIdSchema,
  id: CalculationSettingIdSchema,
})

export type UpsertCalculationSettingsInput = z.infer<
  typeof UpsertCalculationSettingsInputSchema
>
