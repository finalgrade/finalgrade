import { StudentSemesterIdSchema } from '#api/library/entites/student-semester/student-semester.js'
import { UpsertStudentSemesterInputSchema } from '#api/library/services/student-semester/dto/input.js'
import {
  GetStudentSemestersArgsSchema,
  StudentSemesterOutputSchema,
} from '#api/library/services/student-semester/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const studentSemesterRouter = t.router({
  list: publicProcedure
    .input(GetStudentSemestersArgsSchema)
    .output(StudentSemesterOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.studentSemesterService.list(input)
    }),

  upsert: publicProcedure
    .input(UpsertStudentSemesterInputSchema.array())
    .output(StudentSemesterIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.studentSemesterService.upsert(input)
    }),
})
