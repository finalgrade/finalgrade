import type { CurriculumItemUpsertInput } from '@repo/api/library/services/curriculum-items/dto/curriculum-input.js'
import {
  type CurriculumItemOutput,
  CurriculumItemOutputSchema,
} from '@repo/api/library/services/curriculum-items/dto/curriculum-output.js'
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

const mutationFn: MutationFn<CurriculumItemOutput> = async ({
  transaction,
}) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (deletes.length) {
    await trpc.curriculumItems.delete.mutate(
      deletes.map(({ modified }) => modified.id)
    )
  }

  if (upserts.length) {
    await trpc.curriculumItems.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          description: modified.description,
          displayName: modified.displayName,
          id: modified.id,
        } satisfies CurriculumItemUpsertInput
      })
    )
  }

  await curriculumItemCollection.utils.refetch()
}

export const curriculumItemCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'curriculum-items',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async () => {
      return trpc.curriculumItems.list.query()
    },
    queryKey: ['curriculum-items'],
    schema: CurriculumItemOutputSchema,
    staleTime: STALE_TIME.long,
  })
)

curriculumItemCollection.createIndex((row) => row.id)
