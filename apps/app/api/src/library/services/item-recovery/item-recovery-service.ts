import type { Context } from '#api/library/context/index.js'
import type { SchoolYearId } from '#api/library/entites/semester/school-year-id.js'
import { createClassGroupDisplayName } from '../document/helper/classgroup-displayname.js'
import type { ItemRecoveryInput } from './dto/input.js'
import type { ListRecoveryItemsOutput } from './dto/output.js'

export class ItemRecoveryService {
  public constructor(private ctx: Context) {
    this.ctx = ctx
  }

  public async list(
    schoolYearId: SchoolYearId
  ): Promise<ListRecoveryItemsOutput> {
    const [
      calculationSettings,
      classGroups,
      curriculumItems,
      subjects,
      semesters,
      students,
      teachers,
      users,
    ] = await Promise.all([
      this.ctx.store.calculationSettings.getAll({
        includeDeleted: true,
      }),
      this.ctx.store.classGroups.getAll({
        includeDeleted: true,
        schoolYearIds: [schoolYearId],
      }),
      this.ctx.store.curriculumItems.getAll({
        includeDeleted: true,
      }),
      this.ctx.store.subjects.getAll(),
      this.ctx.store.semesters.getAll({
        includeDeleted: true,
        schoolYearIds: [schoolYearId],
      }),
      this.ctx.store.students.getAll({
        includeDeleted: true,
      }),
      this.ctx.store.teachers.getAll({
        includeDeleted: true,
      }),
      this.ctx.store.users.getAll({
        includeDeleted: true,
      }),
    ])

    const subjectMap = new Map(subjects.map((subject) => [subject.id, subject]))

    return {
      calculationSettings: calculationSettings.flatMap((item) => {
        if (!item.deletedAt) {
          return []
        }
        return [
          {
            deletedAt: item.deletedAt.toISOString(),
            description: '',
            displayName: item.displayName,
            id: item.id,
          },
        ]
      }),
      classGroups: classGroups.flatMap((item) => {
        if (!item.deletedAt) {
          return []
        }
        return [
          {
            deletedAt: item.deletedAt.toISOString(),
            description: '',
            displayName: createClassGroupDisplayName(item),
            id: item.id,
          },
        ]
      }),
      curriculumItems: curriculumItems.flatMap((item) => {
        if (!item.deletedAt) {
          return []
        }
        return [
          {
            deletedAt: item.deletedAt.toISOString(),
            description: item.description,
            displayName: item.displayName,
            id: item.id,
          },
        ]
      }),
      semesters: semesters.flatMap((item) => {
        if (!item.deletedAt) {
          return []
        }
        return [
          {
            deletedAt: item.deletedAt.toISOString(),
            description: '',
            displayName: item.displayName,
            id: item.id,
          },
        ]
      }),
      students: students.flatMap((item) => {
        if (!item.deletedAt) {
          return []
        }
        return [
          {
            deletedAt: item.deletedAt.toISOString(),
            description: item.dateOfBirth || '',
            displayName: `${item.firstName} ${item.lastName}`,
            id: item.id,
          },
        ]
      }),
      teachers: teachers.flatMap((item) => {
        if (!item.deletedAt) {
          return []
        }

        const subjectDisplayNames = item.subjectIds
          .map((subjectId) => subjectMap.get(subjectId)?.displayName)
          .filter((name): name is string => !!name)

        return [
          {
            deletedAt: item.deletedAt.toISOString(),
            description: subjectDisplayNames.join(', '),
            displayName: `${item.firstName} ${item.lastName}`,
            id: item.id,
          },
        ]
      }),
      users: users.flatMap((item) => {
        if (!item.deletedAt) {
          return []
        }
        return [
          {
            deletedAt: item.deletedAt.toISOString(),
            description: '',
            displayName: item.name,
            id: item.id,
          },
        ]
      }),
    }
  }

  public async recover(inputs: ItemRecoveryInput): Promise<void> {
    const [
      calculationSettings,
      classGroups,
      curriculumItems,
      semesters,
      students,
      teachers,
      users,
    ] = await Promise.all([
      this.ctx.store.calculationSettings.getAll({
        ids: inputs.calculationSettingIds,
        includeDeleted: true,
      }),
      this.ctx.store.classGroups.getAll({
        ids: inputs.classGroupIds,
        includeDeleted: true,
      }),
      this.ctx.store.curriculumItems.getAll({
        ids: inputs.curriculumItemIds,
        includeDeleted: true,
      }),
      this.ctx.store.semesters.getAll({
        ids: inputs.semesterIds,
        includeDeleted: true,
      }),
      this.ctx.store.students.getAll({
        ids: inputs.studentIds,
        includeDeleted: true,
      }),
      this.ctx.store.teachers.getAll({
        ids: inputs.teacherIds,
        includeDeleted: true,
      }),
      this.ctx.store.users.getAll({
        ids: inputs.userIds,
        includeDeleted: true,
      }),
    ])

    await Promise.all([
      this.ctx.store.calculationSettings.upsert(
        calculationSettings
          .filter((item) => item.deletedAt !== null)
          .map((item) => ({
            ...item,
            deletedAt: null,
          }))
      ),
      this.ctx.store.classGroups.upsert(
        classGroups
          .filter((item) => item.deletedAt !== null)
          .map((item) => ({
            ...item,
            deletedAt: null,
          }))
      ),
      this.ctx.store.curriculumItems.upsert(
        curriculumItems
          .filter((item) => item.deletedAt !== null)
          .map((item) => ({
            ...item,
            deletedAt: null,
          }))
      ),
      this.ctx.store.semesters.upsert(
        semesters
          .filter((item) => item.deletedAt !== null)
          .map((item) => ({
            ...item,
            deletedAt: null,
          }))
      ),
      this.ctx.store.students.upsert(
        students
          .filter((item) => item.deletedAt !== null)
          .map((item) => ({
            ...item,
            deletedAt: null,
          }))
      ),
      this.ctx.store.teachers.upsert(
        teachers
          .filter((item) => item.deletedAt !== null)
          .map((item) => ({
            ...item,
            deletedAt: null,
          }))
      ),
      this.ctx.store.users.upsert(
        users
          .filter((item) => item.deletedAt !== null)
          .map((item) => ({
            ...item,
            deletedAt: null,
          }))
      ),
    ])
  }
}
