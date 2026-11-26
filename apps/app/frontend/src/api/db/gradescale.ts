import type { UpsertGradeScaleInput } from '@repo/api/library/services/gradescale/dto/input.js'
import {
  type GradeScaleOutput,
  GradeScaleOutputSchema,
} from '@repo/api/library/services/gradescale/dto/output.js'
import { queryCollectionOptions } from '@tanstack/query-db-collection'
import {
  BasicIndex,
  createCollection,
  type MutationFn,
} from '@tanstack/react-db'
import { partition } from 'remeda'
import { queryClient } from '@/provider/query.js'
import { trpc } from '../adapters/trpc.js'
import { STALE_TIME } from '../const.js'

const mutationFn: MutationFn<GradeScaleOutput> = async ({ transaction }) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (deletes.length) {
    await trpc.gradeScales.delete.mutate(
      deletes.map(({ modified }) => modified.id)
    )
  }

  if (upserts.length) {
    await trpc.gradeScales.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          bestGrade: modified.bestGrade,
          gradeLabels: modified.gradeLabels,
          id: modified.id,
          worstGrade: modified.worstGrade,
        } satisfies UpsertGradeScaleInput
      })
    )
  }

  await gradeScaleCollection.utils.refetch()
}

export const gradeScaleCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'grade-scales',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async () => {
      const response = await trpc.gradeScales.list.query()
      return response
    },
    queryKey: ['grade-scales'],
    schema: GradeScaleOutputSchema,
    staleTime: STALE_TIME.long,
  })
)

gradeScaleCollection.createIndex((row) => row.id)
