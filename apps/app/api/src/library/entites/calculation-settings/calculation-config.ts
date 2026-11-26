import { NameSchema } from '@repo/utils'
import { z } from 'zod'
import { AssessmentTypeSchema } from '../assessment/assessment-type.js'

export const WeightSchema = z.number().min(0).max(1000)

export const RoundingMethodSchema = z.enum(['nearest', 'floor', 'ceil', 'none']) // mathematisch runden, rest abschneiden, aufrunden, abrunden

export type RoundingMethod = z.infer<typeof RoundingMethodSchema>

/**
 * Rounding rules for a grade or component
 */
export const RoundingSchema = z.object({
  decimalPlaces: z.number().int().min(0).max(3), // number of decimal places for intermediate results
  method: RoundingMethodSchema,
})

export const CalculationConfigSchema = z.object({
  categories: z.partialRecord(
    AssessmentTypeSchema,
    z.object({
      displayName: NameSchema,
      id: z.string(),
      locked: z.boolean(),
      weights: z
        .object({
          minCount: z.number(),
          weight: WeightSchema,
        })
        .array(),
    })
  ),
  countedAssessmentType: AssessmentTypeSchema,
  rounding: RoundingSchema,
  suffixes: z.object({
    affectCalculation: z.boolean(),
    allowInput: z.boolean(),
  }),
  /*
   * should the ui ensure that the weights sum up to 1 (percentage mode) or just apply the weights as they are (grade mode)
   */
  weightInputMode: z.enum(['percentage', 'weighted']),
})

export type CalculationConfig = z.infer<typeof CalculationConfigSchema>
