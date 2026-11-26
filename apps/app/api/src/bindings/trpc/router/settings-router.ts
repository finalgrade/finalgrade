import { SettingsInputSchema } from '#api/library/services/settings/input/settings.js'
import {
  PublicSettingsOutputSchema,
  SettingsOutputSchema,
} from '#api/library/services/settings/output/settings.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const settingsRouter = t.router({
  getAll: publicProcedure
    .output(SettingsOutputSchema)
    .query(async ({ ctx }) => {
      const { lib } = ctx

      return lib.settingsService.get()
    }),

  getPublic: publicProcedure
    .output(PublicSettingsOutputSchema)
    .query(async ({ ctx }) => {
      const { lib } = ctx

      return lib.settingsService.getPublicSettings()
    }),

  update: publicProcedure
    .input(SettingsInputSchema)
    .output(SettingsOutputSchema)
    .mutation(({ ctx, input }) => {
      return ctx.lib.settingsService.update(input)
    }),
})
