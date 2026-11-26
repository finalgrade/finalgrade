import { CalculationSettingIdSchema } from '#api/library/entites/calculation-settings/calculation-settings.js'
import { UpsertCalculationSettingsInputSchema } from '#api/library/services/calculation-settings/dto/inputs.js'
import { CalculationSettingOutputSchema } from '#api/library/services/calculation-settings/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const calculationSettingsRouter = t.router({
  delete: publicProcedure
    .input(CalculationSettingIdSchema)
    .mutation(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.calculationSettingsService.delete(input)
    }),
  list: publicProcedure
    .output(CalculationSettingOutputSchema.array())
    .query(async ({ ctx }) => {
      const { lib } = ctx

      return lib.calculationSettingsService.list()
    }),

  upsert: publicProcedure
    .input(UpsertCalculationSettingsInputSchema.array())
    .output(CalculationSettingIdSchema.array())
    .mutation(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.calculationSettingsService.upsert(input)
    }),
})
