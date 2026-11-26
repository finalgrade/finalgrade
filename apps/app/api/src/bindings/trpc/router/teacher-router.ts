import { TeacherIdSchema } from '#api/library/entites/teacher/teacher.js'
import { UpsertTeacherInputSchema } from '#api/library/services/teacher/inputs/teacher.js'
import {
  TeacherListArgsSchema,
  TeacherOutputSchema,
} from '#api/library/services/teacher/outputs/teacher.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const teacherRouter = t.router({
  delete: publicProcedure
    .input(TeacherIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.teacherService.delete(input)
    }),
  list: publicProcedure
    .input(TeacherListArgsSchema.optional())
    .output(TeacherOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      const allTeacher = await lib.teacherService.list(input)

      return allTeacher
    }),

  upsert: publicProcedure
    .input(UpsertTeacherInputSchema.array())
    .output(TeacherIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.teacherService.upsert(input)
    }),
})
