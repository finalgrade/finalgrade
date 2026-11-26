import type { UpsertTeachingGroupInput } from '@repo/api/library/services/teaching-groups/dto/input.js'
import {
  type TeachingGroupOutput,
  TeachingGroupOutputSchema,
} from '@repo/api/library/services/teaching-groups/dto/output.js'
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

const mutationFn: MutationFn<TeachingGroupOutput> = async ({ transaction }) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (deletes.length) {
    await trpc.teachingGroups.delete.mutate(
      deletes.map(({ modified }) => modified.id)
    )
  }

  if (upserts.length) {
    await trpc.teachingGroups.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          gradeLevels: modified.gradeLevels,
          id: modified.id,
          index: modified.index,
          schoolYearId: modified.schoolYearId,
          subjectId: modified.subjectId,
        } satisfies UpsertTeachingGroupInput
      })
    )
  }

  await teachingGroupCollection.utils.refetch()
}

export const teachingGroupCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'teaching-groups',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async () => {
      return trpc.teachingGroups.list.query()
    },
    queryKey: ['teaching-groups'],
    schema: TeachingGroupOutputSchema,
    staleTime: STALE_TIME.long,
  })
)

teachingGroupCollection.createIndex((row) => row.id)
teachingGroupCollection.createIndex((row) => row.subjectId)
teachingGroupCollection.createIndex((row) => row.schoolYearId)
