import { FontOutputSchema } from '#api/library/services/font/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const fontRouter = t.router({
  list: publicProcedure
    .output(FontOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return await lib.fontService.list()
    }),
})
