import type { UpsertStudentSemesterInput } from '@repo/api/library/services/student-semester/dto/input.js'
import {
  type StudentSemesterOutput,
  StudentSemesterOutputSchema,
} from '@repo/api/library/services/student-semester/dto/output.js'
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

export const studentSemesterMutationFn: MutationFn<
  StudentSemesterOutput
> = async ({ transaction }) => {
  const [, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (upserts.length) {
    await trpc.studentSemesters.upsert.mutate(
      upserts.map(({ modified }) => {
        console.log('🚀 ~ studentSemesterMutationFn ~ modified:', modified)
        return {
          classGroupId: modified.classGroupId ?? null,
          config: modified.config,
          semesterId: modified.semesterId,
          studentId: modified.studentId,
        } satisfies UpsertStudentSemesterInput
      })
    )
  }

  await studentSemesterCollection.utils.refetch()
}

export const studentSemesterCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'studentSemesters',
    onInsert: studentSemesterMutationFn,
    onUpdate: studentSemesterMutationFn,
    queryClient,
    queryFn: async ({ meta }) => {
      const where = parseComparsions<StudentSemesterOutput>(
        meta?.loadSubsetOptions?.where
      )

      const schoolYearId = where.schoolYearId?.[0]

      if (!schoolYearId) {
        throw new Error('schoolYearId is required')
      }

      const response = await trpc.studentSemesters.list.query({
        classGroupIds: where.classGroupId,
        schoolYearId,
      })

      return response as StudentSemesterOutput[]
    },
    queryKey: (ctx) => {
      const where = parseComparsions<StudentSemesterOutput>(ctx.where)

      if (!where.schoolYearId) {
        return ['studentSemesters']
      }

      if (!where.classGroupId) {
        return ['studentSemesters', where.schoolYearId]
      }

      return ['studentSemesters', where.schoolYearId, where.classGroupId]
    },
    schema: StudentSemesterOutputSchema,
    staleTime: STALE_TIME.medium,
    syncMode: 'on-demand',
  })
)

studentSemesterCollection.createIndex((row) => row.id)
studentSemesterCollection.createIndex((row) => row.studentId)
studentSemesterCollection.createIndex((row) => row.semesterId)
studentSemesterCollection.createIndex((row) => row.schoolYearId)
studentSemesterCollection.createIndex((row) => row.classGroupId)

export const createStudentSemesterTransaction = () =>
  createTransaction({
    autoCommit: false,
    mutationFn: async (params: MutationFnParams<StudentSemesterOutput>) => {
      await studentSemesterMutationFn(params)
    },
  })
