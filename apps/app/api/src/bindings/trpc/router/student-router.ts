import { z } from 'zod'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { UpsertStudentInputSchema } from '#api/library/services/student/dto/input.js'
import {
  StudentListArgsSchema,
  StudentOutputSchema,
} from '#api/library/services/student/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const studentRouter = t.router({
  delete: publicProcedure
    .input(StudentIdSchema.array())
    .output(StudentIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.studentService.delete(input)
    }),
  list: publicProcedure
    .input(StudentListArgsSchema.optional())
    .output(StudentOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.studentService.list(input)
    }),

  upsert: publicProcedure
    .input(UpsertStudentInputSchema.array())
    .output(z.string().array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.studentService.upsert(input)
    }),
})
