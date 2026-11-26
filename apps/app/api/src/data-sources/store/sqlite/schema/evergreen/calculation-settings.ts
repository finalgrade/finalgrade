import { NameSchema, VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

const AssessmentTypeSchema = z.enum(['default', 'klausur', 'participation'])

export const CalculationSettingsDataSchema = new VersionedSchema(
  'v1',
  z.object({
    config: z.object({
      categories: z.partialRecord(
        AssessmentTypeSchema,
        z.object({
          displayName: NameSchema,
          id: z.string(),
          locked: z.boolean(),
          weights: z
            .object({
              minCount: z.number(),
              weight: z.number(),
            })
            .array(),
        })
      ),
      countedAssessmentType: AssessmentTypeSchema,
      rounding: z.object({
        decimalPlaces: z.number().int().min(0).max(3), // number of decimal places for intermediate results
        method: z.enum(['nearest', 'floor', 'ceil', 'none']),
      }),
      suffixes: z.object({
        affectCalculation: z.boolean(),
        allowInput: z.boolean(),
      }),
      /*
       * should the ui ensure that the weights sum up to 1 (percentage mode) or just apply the weights as they are (grade mode)
       */
      weightInputMode: z.enum(['percentage', 'weighted']),
    }),
  })
)

export type CalculationSettingsData = z.infer<
  typeof CalculationSettingsDataSchema.currentSchema
>

export type SqliteCalculationSettings = SqliteDB['calculation_settings']
