import type { UpsertClassGroupTeacherInput } from '@repo/api/library/services/class-group-teacher/dto/input.js'
import {
  type ClassGroupTeacherOutput,
  ClassGroupTeacherOutputSchema,
} from '@repo/api/library/services/class-group-teacher/dto/output.js'
import { queryCollectionOptions } from '@tanstack/query-db-collection'
import {
  BasicIndex,
  createCollection,
  createTransaction,
  type MutationFn,
  type MutationFnParams,
} from '@tanstack/react-db'
import { partition } from 'remeda'
import { queryClient } from '@/provider/query.js'
import { trpc } from '../adapters/trpc.js'
import { STALE_TIME } from '../const.js'
import { parseComparsions } from './helper/parse.js'

export const classGroupTeacherMutationFn: MutationFn<
  ClassGroupTeacherOutput
> = async ({ transaction }) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (deletes.length) {
    await trpc.classGroupTeachers.delete.mutate(
      deletes.map(({ modified }) => {
        return {
          classGroupId: modified.classGroupId,
          id: modified.id,
          semesterId: modified.semesterId,
          teacherId: modified.teacherId,
        } satisfies UpsertClassGroupTeacherInput
      })
    )
  }

  if (upserts.length) {
    await trpc.classGroupTeachers.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          classGroupId: modified.classGroupId,
          id: modified.id,
          semesterId: modified.semesterId,
          teacherId: modified.teacherId,
        } satisfies UpsertClassGroupTeacherInput
      })
    )
  }

  await classGroupTeacherCollection.utils.refetch()
}

export const classGroupTeacherCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'classGroupTeachers',
    onDelete: classGroupTeacherMutationFn,
    onInsert: classGroupTeacherMutationFn,
    onUpdate: classGroupTeacherMutationFn,
    queryClient,
    queryFn: async ({ meta }) => {
      const where = parseComparsions<ClassGroupTeacherOutput>(
        meta?.loadSubsetOptions?.where
      )

      const schoolYearId = where.schoolYearId?.[0]

      if (!schoolYearId) {
        throw new Error('schoolYearId is required')
      }

      const response = await trpc.classGroupTeachers.list.query({
        schoolYearId,
      })

      return response
    },
    queryKey: (ctx) => {
      const where = parseComparsions<ClassGroupTeacherOutput>(ctx.where)

      if (!where.schoolYearId) {
        return ['classGroupTeachers']
      }

      return ['classGroupTeachers', where.schoolYearId]
    },
    schema: ClassGroupTeacherOutputSchema,
    staleTime: STALE_TIME.medium,
    syncMode: 'on-demand',
  })
)

classGroupTeacherCollection.createIndex((row) => row.id)
classGroupTeacherCollection.createIndex((row) => row.teacherId)
classGroupTeacherCollection.createIndex((row) => row.semesterId)
classGroupTeacherCollection.createIndex((row) => row.classGroupId)

export const createClassGroupTeacherTransaction = () =>
  createTransaction({
    autoCommit: false,
    mutationFn: async (params: MutationFnParams<ClassGroupTeacherOutput>) => {
      await classGroupTeacherMutationFn(params)
    },
  })
