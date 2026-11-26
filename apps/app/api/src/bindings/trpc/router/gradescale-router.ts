import { GradeScaleIdSchema } from '#api/library/entites/grade-scale/grade-scale.js'
import { UpsertGradeScaleInputSchema } from '#api/library/services/gradescale/dto/input.js'
import { GradeScaleOutputSchema } from '#api/library/services/gradescale/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const gradeScaleRouter = t.router({
  delete: publicProcedure
    .input(GradeScaleIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.gradeScaleService.delete(input)
    }),
  list: publicProcedure
    .output(GradeScaleOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return await lib.gradeScaleService.list()
    }),

  upsert: publicProcedure
    .input(UpsertGradeScaleInputSchema.array())
    .output(GradeScaleIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.gradeScaleService.upsert(input)
    }),
})
