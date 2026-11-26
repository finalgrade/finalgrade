import { asyncFlatMap } from '@repo/utils'
import { cleanStudentSemester } from '#api/library/cleaner/student-semesters.js'
import {
  createStudentSemesterId,
  type StudentSemesterId,
} from '#api/library/entites/student-semester/student-semester.js'
import { DEFAULT_STUDENT_SEMESTER_CONFIG } from '#api/library/entites/student-semester/student-semester-config.js'
import { Service } from '../service.js'
import type { UpsertStudentSemesterInput } from './dto/input.js'
import type {
  GetStudentSemestersArgs,
  StudentSemesterOutput,
} from './dto/output.js'

export class StudentSemesterService extends Service {
  public async list(
    input: GetStudentSemestersArgs
  ): Promise<StudentSemesterOutput[]> {
    const semesters = await this.ctx.store.semesters.getAll({
      schoolYearIds: [input.schoolYearId],
    })

    const semesterIds = semesters.map((s) => s.id)

    const studentSemesters = await this.ctx.store.studentSemesters.getAll({
      classGroupIds: input.classGroupIds,
      semesterIds,
    })

    const studentSemesterData = await asyncFlatMap(
      studentSemesters,
      async (studentSemester) => {
        const semester = semesters.find(
          (s) => s.id === studentSemester.semesterId
        )

        if (!semester) {
          return []
        }

        return {
          classGroupId: studentSemester.classGroupId || null,
          config: studentSemester.config,
          id: studentSemester.id,
          schoolYearId: semester.schoolYearId,
          semesterId: semester.id,
          studentId: studentSemester.studentId,
        } satisfies StudentSemesterOutput
      }
    )

    if (this.isAdmin()) {
      return studentSemesterData
    }

    const teacherId = this.getSessionUser()?.teacherId || null

    if (!teacherId) {
      return []
    }

    const teacherSubjectAssignments =
      await this.ctx.store.teacherSubjectAssignments.getAll({
        semesterIds,
        teacherIds: [teacherId],
      })

    const teachersClassGroups = await this.ctx.store.classGroupTeachers.getAll({
      semesterIds,
      teacherIds: [teacherId],
    })

    const teachingClassGroupsOfTeacher =
      await this.ctx.store.classGroups.getAll({
        ids: teacherSubjectAssignments.flatMap((ct) => ct.classGroupId || []),
      })

    const teachingGroupsOfTeacher = await this.ctx.store.teachingGroups.getAll({
      ids: teacherSubjectAssignments.flatMap((ct) => ct.teachingGroupId || []),
    })

    return studentSemesterData.filter((ss) => {
      const isInTeachersClassGroups = teachersClassGroups.some(
        (cg) => cg.classGroupId === ss.classGroupId
      )

      const isInTeachingGroups = teachingGroupsOfTeacher.some((tg) =>
        teacherSubjectAssignments.some(
          (ct) =>
            ct.teachingGroupId === tg.id &&
            ct.semesterId === ss.semesterId &&
            ct.classGroupId === ss.classGroupId
        )
      )

      const isInTeachingClassGroups = teachingClassGroupsOfTeacher.some((tg) =>
        teacherSubjectAssignments.some(
          (ct) =>
            ct.semesterId === ss.semesterId &&
            ct.classGroupId === ss.classGroupId
        )
      )

      return (
        isInTeachersClassGroups || isInTeachingClassGroups || isInTeachingGroups
      )
    })
  }

  public async upsert(
    _inputs: UpsertStudentSemesterInput[]
  ): Promise<StudentSemesterId[]> {
    const isAdmin = this.isAdmin()

    const student = await this.ctx.store.students.getAll({
      ids: _inputs.map((i) => i.studentId),
    })

    const studentMap = new Map(student.map((s) => [s.id, s]))

    const inputs = _inputs.filter((i) => studentMap.has(i.studentId))

    const semesterIds = inputs.flatMap((i) => i.semesterId)

    const studentSemesters = await this.ctx.store.studentSemesters.getAll({
      semesterIds,
      studentIds: inputs.map((i) => i.studentId),
    })

    const upserted = await this.ctx.store.studentSemesters.upsert(
      inputs.flatMap((input) => {
        const existing = studentSemesters.find(
          (m) =>
            m.semesterId === input.semesterId && m.studentId === input.studentId
        )

        const semesterConfig =
          input.config ?? existing?.config ?? DEFAULT_STUDENT_SEMESTER_CONFIG

        const now = new Date()

        return cleanStudentSemester({
          classGroupId: input.classGroupId,
          config: {
            ...semesterConfig,
            lockedByAdmin:
              input.config?.lockedByAdmin === true
                ? isAdmin
                : (existing?.config.lockedByAdmin ?? false),
          },
          createdAt: now,
          id: createStudentSemesterId({
            semesterId: input.semesterId,
            studentId: input.studentId,
          }),
          semesterId: input.semesterId,
          studentId: input.studentId,
          updatedAt: now,
        })
      })
    )

    return upserted.map((m) => m.id)
  }
}
