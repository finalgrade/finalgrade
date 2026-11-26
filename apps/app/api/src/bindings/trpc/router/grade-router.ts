import { GradeInputSchema } from '#api/library/services/grade/dto/input.js'
import {
  GradeOutputSchema,
  ListGradeArgsSchema,
} from '#api/library/services/grade/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const gradeRouter = t.router({
  list: publicProcedure
    .input(ListGradeArgsSchema)
    .output(GradeOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return await lib.gradeService.list(input)
    }),

  upsert: publicProcedure
    .input(GradeInputSchema.array())
    .output(GradeOutputSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.gradeService.upsert(input)
    }),
})
