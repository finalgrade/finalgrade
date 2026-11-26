import { z } from 'zod'
import {
  CurriculumItemSemesterDeleteInputSchema,
  CurriculumItemSemesterUpsertInputSchema,
} from '#api/library/services/curriculum-item-semester/dto/input.js'
import { CurriculumItemSemesterOutputSchema } from '#api/library/services/curriculum-item-semester/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const curriculumItemSemesterRouter = t.router({
  delete: publicProcedure
    .input(CurriculumItemSemesterDeleteInputSchema.array())
    .mutation(async ({ ctx, input }) => {
      await ctx.lib.curriculumItemSemesterService.delete(input)
    }),

  list: publicProcedure
    .output(CurriculumItemSemesterOutputSchema.array())
    .query(async ({ ctx }) => {
      return ctx.lib.curriculumItemSemesterService.list()
    }),

  upsert: publicProcedure
    .input(CurriculumItemSemesterUpsertInputSchema.array())
    .output(z.string().array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.curriculumItemSemesterService.upsert(input)
    }),
})
