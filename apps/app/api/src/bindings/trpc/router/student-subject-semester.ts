import { StudentSubjectSemesterInputSchema } from '#api/library/services/student-subject-semester/dto/input.js'
import {
  ListStudentSubjectSemesterArgsSchema,
  StudentSubjectSemesterOutputSchema,
} from '#api/library/services/student-subject-semester/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const studentSubjectSemesterRouter = t.router({
  list: publicProcedure
    .input(ListStudentSubjectSemesterArgsSchema)
    .output(StudentSubjectSemesterOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return await lib.studentSubjectSemesterService.list(input)
    }),

  upsert: publicProcedure
    .input(StudentSubjectSemesterInputSchema.array())
    .output(StudentSubjectSemesterOutputSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.studentSubjectSemesterService.upsert(input)
    }),
})
