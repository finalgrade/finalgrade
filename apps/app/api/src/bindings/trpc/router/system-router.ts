import { InitInputSchema } from '#api/library/services/system/dto/input.js'
import { LicenseOutputSchema } from '#api/library/services/system/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const systemRouter = t.router({
  getLicense: publicProcedure
    .output(LicenseOutputSchema)
    .query(async ({ ctx }) => {
      const { lib } = ctx

      return lib.systemService.getLicense()
    }),

  init: publicProcedure
    .input(InitInputSchema)
    .mutation(async ({ ctx, input }) => {
      const { lib } = ctx

      await lib.systemService.init(input)
    }),
})
