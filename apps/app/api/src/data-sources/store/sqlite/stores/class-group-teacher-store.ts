import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { ClassGroupTeacherStore } from '#api/library/context/stores.js'
import {
  type ClassGroupTeacher,
  createClassGroupTeacherId,
} from '#api/library/entites/class-group-teacher/class-group-teacher.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  ClassGroupTeacherDataSchema,
  type SqliteClassGroupTeacher,
} from '../schema/timebased/class-group-teachers.js'

export const mapClassGroupTeacherSqliteData = (
  row: SqliteClassGroupTeacher
): ClassGroupTeacher => {
  const data = ClassGroupTeacherDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    classGroupId: row.classGroupId as ClassGroupTeacher['classGroupId'],
    createdAt,
    id: createClassGroupTeacherId({
      classGroupId: row.classGroupId as ClassGroupTeacher['classGroupId'],
      semesterId: row.semesterId as ClassGroupTeacher['semesterId'],
      teacherId: row.teacherId as ClassGroupTeacher['teacherId'],
    }),
    semesterId: row.semesterId as ClassGroupTeacher['semesterId'],
    teacherId: row.teacherId as ClassGroupTeacher['teacherId'],
    updatedAt,
  }
}

export const createClassGroupTeacherStore = (
  db: KyselyDbConnection
): ClassGroupTeacherStore => {
  const store: ClassGroupTeacherStore = {
    delete: async (input) => {
      const items = ensureArray(input)
      await runBatchesInSequence(items, async (batch) => {
        const rows = ensureArray(batch)
        if (!rows.length) {
          return
        }
        await db
          .deleteFrom('class_group_teachers')
          .where((eb) =>
            eb.or(
              rows.map(({ teacherId, semesterId, classGroupId }) =>
                eb.and([
                  eb('teacherId', '=', teacherId),
                  eb('semesterId', '=', semesterId),
                  eb('classGroupId', '=', classGroupId),
                ])
              )
            )
          )
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('class_group_teachers').selectAll()
      if (opts?.teacherIds !== undefined) {
        query = query.where('teacherId', 'in', opts.teacherIds)
      }
      if (opts?.semesterIds !== undefined) {
        query = query.where('semesterId', 'in', opts.semesterIds)
      }
      if (opts?.classGroupIds !== undefined) {
        query = query.where('classGroupId', 'in', opts.classGroupIds)
      }
      const rows = await query.execute()

      return rows.map(mapClassGroupTeacherSqliteData)
    },
    getById: async ({ teacherId, semesterId, classGroupId }) => {
      const row = await db
        .selectFrom('class_group_teachers')
        .selectAll()
        .where('teacherId', '=', teacherId)
        .where('semesterId', '=', semesterId)
        .where('classGroupId', '=', classGroupId)
        .executeTakeFirst()
      if (!row) {
        return null
      }

      return mapClassGroupTeacherSqliteData(row)
    },
    upsert: async (input) => {
      const insertedRows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          if (!batch.length) {
            return []
          }
          return db
            .insertInto('class_group_teachers')
            .values(
              batch.map((m) => ({
                classGroupId: m.classGroupId,
                createdAt: (m.createdAt ?? new Date()).getTime(),
                data: ClassGroupTeacherDataSchema.toStore({}),
                semesterId: m.semesterId,
                teacherId: m.teacherId,
                updatedAt: Date.now(),
              }))
            )
            .onConflict((oc) =>
              oc
                .columns(['teacherId', 'semesterId', 'classGroupId'])
                .doUpdateSet({
                  data: (eb) => eb.ref('excluded.data'),
                  updatedAt: (eb) => eb.ref('excluded.updatedAt'),
                })
            )
            .returningAll()
            .execute()
        }
      )
      return store.getAll({
        semesterIds: insertedRows.map(
          (r) => r.semesterId as ClassGroupTeacher['semesterId']
        ),
        teacherIds: insertedRows.map(
          (r) => r.teacherId as ClassGroupTeacher['teacherId']
        ),
      })
    },
  }
  return store
}
