import { CurriculumItemIdSchema } from '#api/library/entites/curriculum-item/curriculum-item.js'
import { CurriculumItemUpsertInputSchema } from '#api/library/services/curriculum-items/dto/curriculum-input.js'
import { CurriculumItemOutputSchema } from '#api/library/services/curriculum-items/dto/curriculum-output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const curriculumItemRouter = t.router({
  delete: publicProcedure
    .input(CurriculumItemIdSchema.array())
    .mutation(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.curriculumItemService.softDelete(input)
    }),
  list: publicProcedure
    .output(CurriculumItemOutputSchema.array())
    .query(async ({ ctx }) => {
      const { lib } = ctx

      return lib.curriculumItemService.list()
    }),

  upsert: publicProcedure
    .input(CurriculumItemUpsertInputSchema.array())
    .output(CurriculumItemIdSchema.array())
    .mutation(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.curriculumItemService.upsert(input)
    }),
})
