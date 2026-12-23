import type { UpsertSemesterInput } from '@repo/api/library/services/semesters/dto/input.js'
import {
  type SemesterOutput,
  SemesterOutputSchema,
} from '@repo/api/library/services/semesters/dto/output.js'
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

export const semesterCollectionMutationFn: MutationFn<SemesterOutput> = async ({
  transaction,
}) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (upserts.length) {
    await trpc.semesters.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          dateOfReportIssue: modified.dateOfReportIssue,
          displayName: modified.displayName,
          endsAt: modified.endsAt,
          gradeLevelConfigByTrack: modified.gradeLevelConfigByTrack,
          id: modified.id,
          schoolYearId: modified.schoolYearId,
          settings: modified.settings,
          startsAt: modified.startsAt,
        } satisfies UpsertSemesterInput
      })
    )
  }

  if (deletes.length) {
    await trpc.semesters.delete.mutate(
      deletes.map(({ modified }) => modified.id)
    )
  }

  await semesterCollection.utils.refetch()
}

export const semesterCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'off',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'semesters',
    onDelete: semesterCollectionMutationFn,
    onInsert: semesterCollectionMutationFn,
    onUpdate: semesterCollectionMutationFn,
    queryClient,
    queryFn: () => {
      return trpc.semesters.list.query()
    },
    queryKey: ['semesters'],
    schema: SemesterOutputSchema,
    staleTime: STALE_TIME.long,
  })
)

semesterCollection.createIndex((row) => row.id)
semesterCollection.createIndex((row) => row.schoolYearId)

export const createSemesterTransaction = () =>
  createTransaction({
    autoCommit: false,
    mutationFn: async (params: MutationFnParams<SemesterOutput>) => {
      await semesterCollectionMutationFn(params)
    },
  })
