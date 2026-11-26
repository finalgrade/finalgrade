import { CourseConfigInputSchema } from '#api/library/services/course-config/dto/input.js'
import {
  CourseConfigOutputSchema,
  ListCourseConfigArgsSchema,
} from '#api/library/services/course-config/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const courseConfigRouter = t.router({
  list: publicProcedure
    .input(ListCourseConfigArgsSchema)
    .output(CourseConfigOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return await lib.courseConfigService.list(input)
    }),

  upsert: publicProcedure
    .input(CourseConfigInputSchema.array())
    .output(CourseConfigOutputSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.courseConfigService.upsert(input)
    }),
})
