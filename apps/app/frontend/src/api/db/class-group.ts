import type { UpsertClassGroupInput } from '@repo/api/library/services/group/dto/input.js'
import {
  type ClassGroupOutput,
  ClassGroupOutputSchema,
} from '@repo/api/library/services/group/dto/output.js'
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
import { parseComparsions } from './helper/parse.js'

const mutationFn: MutationFn<ClassGroupOutput> = async ({ transaction }) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (deletes.length) {
    await trpc.classGroups.delete.mutate(
      deletes.map(({ modified }) => modified.id)
    )
  }

  if (upserts.length) {
    await trpc.classGroups.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          gradeLevel: modified.gradeLevel,
          id: modified.id,
          index: modified.index,
          schoolYearId: modified.schoolYearId,
          semesterConfig: modified.semesterConfig,
        } satisfies UpsertClassGroupInput
      })
    )
  }

  await classGroupCollection.utils.refetch()
}

export const classGroupCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'classGroups',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async (ctx) => {
      const where = parseComparsions<ClassGroupOutput>(
        ctx.meta?.loadSubsetOptions?.where
      )

      if (!where.schoolYearId?.length) {
        return []
      }

      return trpc.classGroups.list.query({
        schoolYearIds: where.schoolYearId,
      })
    },
    queryKey: (ctx) => {
      const where = parseComparsions<ClassGroupOutput>(ctx.where)

      if (!where.schoolYearId?.length) {
        return ['classGroups']
      }

      return ['classGroups', where.schoolYearId]
    },
    schema: ClassGroupOutputSchema,
    staleTime: STALE_TIME.long,
    syncMode: 'on-demand',
  })
)

classGroupCollection.createIndex((row) => row.id)
