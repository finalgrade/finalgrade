import { TeacherSubjectAssignmentIdSchema } from '#api/library/entites/teacher-subject-assignment/teacher-subject-assignment.js'
import { UpsertTeacherSubjectAssignmentInputSchema } from '#api/library/services/teacher-subject-assignment/dto/input.js'
import {
  GetTeacherSubjectAssignmentArgsSchema,
  TeacherSubjectAssignmentListOutputSchema,
} from '#api/library/services/teacher-subject-assignment/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const teacherSubjectAssignmentRouter = t.router({
  delete: publicProcedure
    .input(TeacherSubjectAssignmentIdSchema.array())
    .output(TeacherSubjectAssignmentIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.teacherSubjectAssignmentService.delete(input)
    }),
  list: publicProcedure
    .input(GetTeacherSubjectAssignmentArgsSchema)
    .output(TeacherSubjectAssignmentListOutputSchema.array())
    .query(({ ctx, input }) => {
      return ctx.lib.teacherSubjectAssignmentService.list(input)
    }),
  upsert: publicProcedure
    .input(UpsertTeacherSubjectAssignmentInputSchema.array())
    .output(TeacherSubjectAssignmentIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.teacherSubjectAssignmentService.upsert(input)
    }),
})
