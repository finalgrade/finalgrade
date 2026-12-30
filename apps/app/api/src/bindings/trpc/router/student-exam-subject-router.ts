import { StudentExamSubjectIdSchema } from '#api/library/entites/student-exam-subject/student-exam-subject.js'
import { StudentExamSubjectInputSchema } from '#api/library/services/student-exam-subject/dto/input.js'
import {
  ListStudentExamSubjectArgsSchema,
  StudentExamSubjectOutputSchema,
} from '#api/library/services/student-exam-subject/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const studentExamSubjectRouter = t.router({
  delete: publicProcedure
    .input(StudentExamSubjectIdSchema.array())
    .mutation(({ ctx, input }) =>
      ctx.lib.studentExamSubjectService.delete(input)
    ),
  list: publicProcedure
    .input(ListStudentExamSubjectArgsSchema)
    .output(StudentExamSubjectOutputSchema.array())
    .query(({ ctx, input }) => ctx.lib.studentExamSubjectService.list(input)),
  upsert: publicProcedure
    .input(StudentExamSubjectInputSchema.array())
    .output(StudentExamSubjectIdSchema.array())
    .mutation(({ ctx, input }) =>
      ctx.lib.studentExamSubjectService.upsert(input)
    ),
})
