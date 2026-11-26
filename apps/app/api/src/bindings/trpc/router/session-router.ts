import { SessionOutputSchema } from '#api/library/services/sessions/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const sessionRouter = t.router({
  getMySession: publicProcedure
    .output(SessionOutputSchema.nullable())
    .query(async ({ ctx }) => {
      return await ctx.lib.sessionService.getMySession()
    }),
})
