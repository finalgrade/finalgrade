import type { UpdateUploadInput } from '@repo/api/library/services/uploads/dto/input.js'
import {
  type UploadOutput,
  UploadOutputSchema,
} from '@repo/api/library/services/uploads/dto/output.js'
import { queryCollectionOptions } from '@tanstack/query-db-collection'
import {
  BasicIndex,
  createCollection,
  type MutationFn,
} from '@tanstack/react-db'
import { partition } from 'remeda'
import { queryClient } from '@/provider/query.js'
import { trpc } from '../adapters/trpc.js'

const mutationFn: MutationFn<UploadOutput> = async ({ transaction }) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (deletes.length) {
    await trpc.uploads.delete.mutate(deletes.map(({ modified }) => modified.id))
  }

  if (upserts.length) {
    await trpc.uploads.update.mutate(
      upserts.map(({ modified }) => {
        return {
          displayName: modified.displayName,
          id: modified.id,
        } satisfies UpdateUploadInput
      })
    )
  }

  await uploadCollection.utils.refetch()
}

export const uploadCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'uploads',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: () => {
      return trpc.uploads.list.query()
    },
    queryKey: ['uploads'],
    schema: UploadOutputSchema,
  })
)

uploadCollection.createIndex((row) => row.id)
