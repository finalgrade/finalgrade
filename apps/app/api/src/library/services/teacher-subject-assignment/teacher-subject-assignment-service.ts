import { SystemError } from '@repo/utils'
import { SemesterAggregate } from '#api/library/aggregates/semester.js'
import { cleanTeacherSubjectAssignment } from '#api/library/cleaner/teacher-subject-assignment.js'
import type { TeacherSubjectAssignment } from '#api/library/entites/teacher-subject-assignment/teacher-subject-assignment.js'
import { Service } from '../service.js'
import type { UpsertTeacherSubjectAssignmentInput } from './dto/input.js'
import type {
  GetTeacherSubjectAssignmentArgs,
  TeacherSubjectAssignmentListOutput,
} from './dto/output.js'

export class TeacherSubjectAssignmentService extends Service {
  public async list(
    input: GetTeacherSubjectAssignmentArgs
  ): Promise<TeacherSubjectAssignmentListOutput[]> {
    const semesters = await SemesterAggregate.getBySchoolYearId(
      this.ctx.store,
      input.schoolYearIds
    )

    const semesterIds = semesters.map((s) => s.id)

    const teacherSubjectAssignments =
      await this.ctx.store.teacherSubjectAssignments.getAll({
        semesterIds,
        subjectIds: input.subjectIds,
      })

    const schoolYearBySemesterId = new Map<
      string,
      TeacherSubjectAssignmentListOutput['schoolYearId']
    >(semesters.map((s) => [s.id, s.raw.schoolYearId] as const))

    const res = teacherSubjectAssignments.map((ct) => {
      const schoolYearId = schoolYearBySemesterId.get(ct.semesterId)

      if (!schoolYearId) {
        throw new SystemError('Semester not found', 'NOT_FOUND')
      }

      return {
        classGroupId: ct.classGroupId,
        id: ct.id,
        schoolYearId,
        semesterId: ct.semesterId,
        subjectId: ct.subjectId,
        teacherId: ct.teacherId,
        teachingGroupId: ct.teachingGroupId,
      }
    })

    return res
  }

  public async upsert(
    inputs: UpsertTeacherSubjectAssignmentInput[]
  ): Promise<TeacherSubjectAssignment['id'][]> {
    const now = new Date()

    const [semesters, subjects, teachers, teacherSubjectAssignments] =
      await Promise.all([
        this.ctx.store.semesters.getAll(),
        this.ctx.store.subjects.getAll(),
        this.ctx.store.teachers.getAll(),
        this.ctx.store.teacherSubjectAssignments.getAll(),
      ])

    const semesterIdSet = new Set(semesters.map((s) => s.id))
    const subjectIdSet = new Set(subjects.map((s) => s.id))
    const teacherIdSet = new Set(teachers.map((t) => t.id))

    const teacherSubjectAssignmentMap = new Map<
      TeacherSubjectAssignment['id'],
      TeacherSubjectAssignment
    >(teacherSubjectAssignments.map((sta) => [sta.id, sta]))

    const upsertedTeacherSubjectAssignments =
      await this.ctx.store.teacherSubjectAssignments.upsert(
        inputs.flatMap((input) => {
          if (!subjectIdSet.has(input.subjectId)) {
            throw new SystemError('Subject not found', 'NOT_FOUND')
          }

          if (!semesterIdSet.has(input.semesterId)) {
            throw new SystemError('Semester not found', 'NOT_FOUND')
          }

          if (!teacherIdSet.has(input.teacherId)) {
            throw new SystemError('Teacher not found', 'NOT_FOUND')
          }

          if (input.classGroupId && input.teachingGroupId) {
            throw new SystemError(
              'classGroupId and teachingGroupId cannot both be set.',
              'BAD_REQUEST'
            )
          }

          const existing = teacherSubjectAssignmentMap.get(input.id)

          return cleanTeacherSubjectAssignment({
            classGroupId: input.classGroupId,
            createdAt: existing?.createdAt ?? now,
            id: existing?.id ?? input.id,
            semesterId: input.semesterId,
            subjectId: input.subjectId,
            teacherId: input.teacherId,
            teachingGroupId: input.teachingGroupId,
            updatedAt: now,
          })
        })
      )

    return upsertedTeacherSubjectAssignments.map((ct) => ct.id)
  }

  public async delete(
    ids: TeacherSubjectAssignment['id'][]
  ): Promise<TeacherSubjectAssignment['id'][]> {
    await this.ctx.store.teacherSubjectAssignments.delete(ids)
    return ids
  }
}
