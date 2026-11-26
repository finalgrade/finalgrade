import { ClassGroupTeacherIdSchema } from '#api/library/entites/class-group-teacher/class-group-teacher.js'
import { UpsertClassGroupTeacherInputSchema } from '#api/library/services/class-group-teacher/dto/input.js'
import {
  ClassGroupTeacherOutputSchema,
  GetClassGroupTeachersArgsSchema,
} from '#api/library/services/class-group-teacher/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const classGroupTeacherRouter = t.router({
  delete: publicProcedure
    .input(UpsertClassGroupTeacherInputSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.classGroupTeacherService.delete(input)
    }),
  list: publicProcedure
    .input(GetClassGroupTeachersArgsSchema)
    .output(ClassGroupTeacherOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.classGroupTeacherService.list(input)
    }),

  upsert: publicProcedure
    .input(UpsertClassGroupTeacherInputSchema.array())
    .output(ClassGroupTeacherIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.classGroupTeacherService.upsert(input)
    }),
})
