import type { UpdateSnapshotInput } from '@repo/api/library/services/snapshot/dto/input.js'
import {
  type SnapshotOutput,
  SnapshotOutputSchema,
} from '@repo/api/library/services/snapshot/dto/output.js'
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

const mutationFn: MutationFn<SnapshotOutput> = async ({ transaction }) => {
  const [deletes, updates] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (deletes.length) {
    await trpc.snapshots.delete.mutate(
      deletes.map(({ modified }) => modified.id)
    )
  }

  if (updates.length) {
    await trpc.snapshots.update.mutate(
      updates.map(({ modified }) => {
        return {
          description: modified.description,
          id: modified.id,
        } satisfies UpdateSnapshotInput
      })
    )
  }

  await snapshotCollection.utils.refetch()
}

export const snapshotCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'snapshots',
    onDelete: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async () => {
      const response = await trpc.snapshots.list.query()
      return response
    },
    queryKey: ['snapshots'],
    schema: SnapshotOutputSchema,
    staleTime: STALE_TIME.long,
  })
)

snapshotCollection.createIndex((row) => row.id)
