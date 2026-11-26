import {
  AuditOutputSchema,
  ListAuditInputSchema,
} from '#api/library/services/audit/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const auditRouter = t.router({
  list: publicProcedure
    .input(ListAuditInputSchema)
    .output(AuditOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.auditService.list(input)
    }),
})
