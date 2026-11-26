import { StudentSubjectAssignmentIdSchema } from '#api/library/entites/student-subject-assignment/subject-assignment.js'
import { UpsertStudentSubjectAssignmentInputSchema } from '#api/library/services/student-subject-assigments/dto/input.js'
import {
  ListStudentSubjectAssignmentArgsSchema,
  StudentSubjectAssignmentOutputSchema,
} from '#api/library/services/student-subject-assigments/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const studentSubjectAssignmentRouter = t.router({
  list: publicProcedure
    .input(ListStudentSubjectAssignmentArgsSchema)
    .output(StudentSubjectAssignmentOutputSchema.array())
    .query(async ({ ctx, input }) => {
      const { lib } = ctx

      return lib.studentSubjectAssignmentService.list(input)
    }),

  upsert: publicProcedure
    .input(UpsertStudentSubjectAssignmentInputSchema.array())
    .output(StudentSubjectAssignmentIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.studentSubjectAssignmentService.upsert(input)
    }),
})
