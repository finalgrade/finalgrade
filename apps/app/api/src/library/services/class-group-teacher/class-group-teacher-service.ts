import { asyncFlatMap } from '@repo/utils'
import { SemesterAggregate } from '#api/library/aggregates/semester.js'
import { cleanClassGroupTeacher } from '#api/library/cleaner/class-group-teacher.js'
import {
  type ClassGroupTeacherId,
  createClassGroupTeacherId,
} from '#api/library/entites/class-group-teacher/class-group-teacher.js'
import { Service } from '../service.js'
import type { UpsertClassGroupTeacherInput } from './dto/input.js'
import type {
  ClassGroupTeacherOutput,
  GetClassGroupTeachersArgs,
} from './dto/output.js'

export class ClassGroupTeacherService extends Service {
  public async list(
    input: GetClassGroupTeachersArgs
  ): Promise<ClassGroupTeacherOutput[]> {
    const semesters = await SemesterAggregate.getBySchoolYearId(
      this.ctx.store,
      input.schoolYearId
    )
    const semesterIds = semesters.map((s) => s.id)

    const teachers = await this.ctx.store.teachers.getAll({})

    const teacherIds = teachers.map((s) => s.id)

    const classGroupTeachers = await this.ctx.store.classGroupTeachers.getAll({
      semesterIds,
      teacherIds,
    })

    const classGroupTeacherData = await asyncFlatMap(
      classGroupTeachers,
      async (classGroupTeacher) => {
        const semester = semesters.find(
          (s) => s.id === classGroupTeacher.semesterId
        )

        if (!semester) {
          return []
        }

        return {
          classGroupId: classGroupTeacher.classGroupId,
          id: classGroupTeacher.id,
          schoolYearId: semester.raw.schoolYearId,
          semesterId: semester.id,
          teacherId: classGroupTeacher.teacherId,
        } satisfies ClassGroupTeacherOutput
      }
    )

    return classGroupTeacherData
  }

  public async upsert(
    _inputs: UpsertClassGroupTeacherInput[]
  ): Promise<ClassGroupTeacherId[]> {
    const teacher = await this.ctx.store.teachers.getAll({
      ids: _inputs.map((i) => i.teacherId),
    })

    const teacherMap = new Map(teacher.map((t) => [t.id, t]))

    const inputs = _inputs.filter((i) => teacherMap.has(i.teacherId))

    const semesterIds = inputs.flatMap((i) => i.semesterId)

    const classGroupTeachers = await this.ctx.store.classGroupTeachers.getAll({
      semesterIds,
      teacherIds: inputs.map((i) => i.teacherId),
    })

    const upserted = await this.ctx.store.classGroupTeachers.upsert(
      inputs.map((input) => {
        classGroupTeachers.find((m) => m.id === input.id)

        const now = new Date()

        return cleanClassGroupTeacher({
          classGroupId: input.classGroupId,
          createdAt: now,
          id: createClassGroupTeacherId({
            classGroupId: input.classGroupId,
            semesterId: input.semesterId,
            teacherId: input.teacherId,
          }),
          semesterId: input.semesterId,
          teacherId: input.teacherId,
          updatedAt: now,
        })
      })
    )

    return upserted.map((m) => m.id)
  }

  public async delete(inputs: UpsertClassGroupTeacherInput[]): Promise<void> {
    await this.ctx.store.classGroupTeachers.delete(inputs)
  }
}
