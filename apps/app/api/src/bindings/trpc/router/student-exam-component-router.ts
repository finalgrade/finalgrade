import { StudentExamComponentIdSchema } from '#api/library/entites/student-exam-component/student-exam-component.js'
import { StudentExamComponentInputSchema } from '#api/library/services/student-exam-component/dto/input.js'
import {
  ListStudentExamComponentArgsSchema,
  StudentExamComponentOutputSchema,
} from '#api/library/services/student-exam-component/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const studentExamComponentRouter = t.router({
  delete: publicProcedure
    .input(StudentExamComponentIdSchema.array())
    .mutation(({ ctx, input }) =>
      ctx.lib.studentExamComponentService.delete(input)
    ),
  list: publicProcedure
    .input(ListStudentExamComponentArgsSchema)
    .output(StudentExamComponentOutputSchema.array())
    .query(({ ctx, input }) => ctx.lib.studentExamComponentService.list(input)),
  upsert: publicProcedure
    .input(StudentExamComponentInputSchema.array())
    .output(StudentExamComponentIdSchema.array())
    .mutation(({ ctx, input }) =>
      ctx.lib.studentExamComponentService.upsert(input)
    ),
})
