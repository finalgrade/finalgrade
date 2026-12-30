import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { ItemRecoveryInputSchema } from '#api/library/services/item-recovery/dto/input.js'
import { ListRecoveryItemsOutputSchema } from '#api/library/services/item-recovery/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const itemRecoveryRouter = t.router({
  list: publicProcedure
    .input(SchoolYearIdSchema.array())
    .output(ListRecoveryItemsOutputSchema)
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return await lib.itemRecoveryService.list(input)
    }),

  recover: publicProcedure
    .input(ItemRecoveryInputSchema)
    .mutation(({ ctx, input }) => {
      return ctx.lib.itemRecoveryService.recover(input)
    }),
})
