import { asyncFlatMap } from '@repo/utils'
import { SemesterAggregate } from '#api/library/aggregates/semester.js'
import { cleanStudentSubjectAssignment } from '#api/library/cleaner/subject-student.js'
import {
  createStudentSubjectAssignmentId,
  type StudentSubjectAssignmentId,
} from '#api/library/entites/student-subject-assignment/subject-assignment.js'
import { Service } from '../service.js'
import type { UpsertStudentSubjectAssignmentInput } from './dto/input.js'
import type {
  ListStudentSubjectAssignmentArgs,
  StudentSubjectAssignmentOutput,
} from './dto/output.js'

export class StudentSubjectAssignmentService extends Service {
  public async list(
    input: ListStudentSubjectAssignmentArgs
  ): Promise<StudentSubjectAssignmentOutput[]> {
    const semesters = await SemesterAggregate.getBySchoolYearId(
      this.ctx.store,
      input.schoolYearId
    )

    const semesterIds = semesters.map((s) => s.id)

    const students = await this.ctx.store.students.getAll({})

    const studentIds = students.map((s) => s.id)

    const subjectAssignments =
      await this.ctx.store.studentSubjectAssignments.getAll({
        semesterIds,
        studentIds,
      })

    return asyncFlatMap(students, async (student) =>
      asyncFlatMap(semesters, async (semester) => {
        const subjectSemesterAssignments = subjectAssignments.filter(
          (subjectStudent) =>
            subjectStudent.semesterId === semester.id &&
            subjectStudent.studentId === student.id
        )

        return subjectSemesterAssignments.flatMap((assignment) => {
          return {
            curriculumItemId: assignment.curriculumItemId,
            id: assignment.id,
            schoolYearId: semester.raw.schoolYearId,
            semesterId: semester.id,
            studentId: student.id,
            subjectId: assignment.subjectId,
            teachingGroupId: assignment.teachingGroupId,
          } satisfies StudentSubjectAssignmentOutput
        })
      })
    )
  }

  public async upsert(
    _inputs: UpsertStudentSubjectAssignmentInput[]
  ): Promise<StudentSubjectAssignmentId[]> {
    const student = await this.ctx.store.students.getAll({
      ids: _inputs.map((i) => i.studentId),
    })

    const studentMap = new Map(student.map((s) => [s.id, s]))

    const inputs = _inputs.filter((i) => studentMap.has(i.studentId))

    const now = new Date()

    const subjects = await this.ctx.store.subjects.getAll()

    const upserted = await this.ctx.store.studentSubjectAssignments.upsert(
      inputs.flatMap((subjectAssignment) => {
        return cleanStudentSubjectAssignment(
          {
            createdAt: now,
            curriculumItemId: subjectAssignment.curriculumItemId,
            id: createStudentSubjectAssignmentId({
              curriculumItemId: subjectAssignment.curriculumItemId,
              semesterId: subjectAssignment.semesterId,
              studentId: subjectAssignment.studentId,
            }),
            semesterId: subjectAssignment.semesterId,
            studentId: subjectAssignment.studentId,
            subjectId: subjectAssignment.subjectId,
            teachingGroupId: subjectAssignment.teachingGroupId || null,
            updatedAt: now,
          },
          {
            subjects,
          }
        )
      })
    )

    return upserted.map((s) => s.id)
  }
}
