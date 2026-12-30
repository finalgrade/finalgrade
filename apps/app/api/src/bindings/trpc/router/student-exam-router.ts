import { StudentExamIdSchema } from '#api/library/entites/student-exam/student-exam.js'
import { StudentExamInputSchema } from '#api/library/services/student-exam/dto/input.js'
import {
  ListStudentExamArgsSchema,
  StudentExamOutputSchema,
} from '#api/library/services/student-exam/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const studentExamRouter = t.router({
  list: publicProcedure
    .input(ListStudentExamArgsSchema)
    .output(StudentExamOutputSchema.array())
    .query(({ ctx, input }) => ctx.lib.studentExamService.list(input)),
  upsert: publicProcedure
    .input(StudentExamInputSchema.array())
    .output(StudentExamIdSchema.array())
    .mutation(({ ctx, input }) => ctx.lib.studentExamService.upsert(input)),
})
