import type { UpsertSubjectInput } from '@repo/api/library/services/subjects/dto/input.js'
import {
  type SubjectOutput,
  SubjectOutputSchema,
} from '@repo/api/library/services/subjects/dto/output.js'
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

const mutationFn: MutationFn<SubjectOutput> = async ({ transaction }) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (upserts.length) {
    await trpc.subjects.upsert.mutate(
      upserts
        .map(({ modified }) => {
          return {
            curriculumItemId: modified.curriculumItemId,
            deletedAt: modified.deletedAt,
            displayName: modified.displayName,
            id: modified.id,
          } satisfies UpsertSubjectInput
        })
        .filter((item) => item !== undefined) as UpsertSubjectInput[]
    )
  }

  await subjectCollection.utils.refetch()
}

export const subjectCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'subjects',
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async () => {
      return trpc.subjects.list.query()
    },
    queryKey: ['subjects'],
    schema: SubjectOutputSchema,
    staleTime: STALE_TIME.long,
  })
)

subjectCollection.createIndex((row) => row.id)
subjectCollection.createIndex((row) => row.curriculumItemId)
