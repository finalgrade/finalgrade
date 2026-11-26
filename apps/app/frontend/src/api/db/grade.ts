import type { GradeInput } from '@repo/api/library/services/grade/dto/input.js'
import {
  type GradeOutput,
  GradeOutputSchema,
} from '@repo/api/library/services/grade/dto/output.js'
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
import { parseComparsions } from './helper/parse.js'

export const gradeCollectionMutationFn: MutationFn<GradeOutput> = async ({
  transaction,
}) => {
  const [, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (upserts.length) {
    await trpc.grades.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          assessmentId: modified.assessmentId,
          studentId: modified.studentId,
          suffix: modified.suffix,
          type: modified.type,
          value: modified.value,
        } satisfies GradeInput
      })
    )
  }

  await gradeCollection.utils.refetch()
}

export const gradeCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'off',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'grades',
    onDelete: gradeCollectionMutationFn,
    onInsert: gradeCollectionMutationFn,
    onUpdate: gradeCollectionMutationFn,
    queryClient,
    queryFn: (ctx) => {
      const where = parseComparsions<GradeOutput>(
        ctx.meta?.loadSubsetOptions?.where
      )

      return trpc.grades.list.query({
        assessmentIds: where.assessmentId || [],
      })
    },
    queryKey: (ctx) => {
      const where = parseComparsions<GradeOutput>(ctx.where)

      if (!where.assessmentId) {
        return ['grades']
      }

      return ['grades', where.assessmentId.join(',')]
    },
    schema: GradeOutputSchema,
    syncMode: 'on-demand',
  })
)

gradeCollection.createIndex((row) => row.id)
gradeCollection.createIndex((row) => row.assessmentId)
gradeCollection.createIndex((row) => row.studentId)

export const createGradeTransaction = () =>
  createTransaction({
    autoCommit: false,
    mutationFn: async (params: MutationFnParams<GradeOutput>) => {
      await gradeCollectionMutationFn(params)
    },
  })
