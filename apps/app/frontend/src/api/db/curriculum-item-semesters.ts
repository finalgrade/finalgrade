import type {
  CurriculumItemSemesterDeleteInput,
  CurriculumItemSemesterUpsertInput,
} from '@repo/api/library/services/curriculum-item-semester/dto/input.js'
import {
  type CurriculumItemSemesterOutput,
  CurriculumItemSemesterOutputSchema,
} from '@repo/api/library/services/curriculum-item-semester/dto/output.js'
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
import { subjectSemesterCollection } from './subject-semesters.js'

const mutationFn: MutationFn<CurriculumItemSemesterOutput> = async ({
  transaction,
}) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (deletes.length) {
    await trpc.curriculumItemSemesters.delete.mutate(
      deletes.map(({ modified }) => {
        return {
          curriculumItemId: modified.curriculumItemId,
          educationTrack: modified.educationTrack,
          gradeLevel: modified.gradeLevel,
          semesterId: modified.semesterId,
        } satisfies CurriculumItemSemesterDeleteInput
      })
    )
  }

  if (upserts.length) {
    await trpc.curriculumItemSemesters.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          active: modified.active,
          category: modified.category,
          curriculumItemId: modified.curriculumItemId,
          educationTrack: modified.educationTrack,
          gradeLevel: modified.gradeLevel,
          groupingMode: modified.groupingMode,
          isMandatory: modified.isMandatory,
          reportComment: modified.reportComment,
          semesterId: modified.semesterId,
          subjectArea: modified.subjectArea,
        } satisfies CurriculumItemSemesterUpsertInput
      })
    )
  }

  await curriculumItemSemesterCollection.utils.refetch()

  // deleting a curriculum item semester also deletes its subject semesters
  if (deletes.length) {
    await subjectSemesterCollection.utils.refetch()
  }
}

export const curriculumItemSemesterCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'curriculum-item-semesters',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async () => {
      return trpc.curriculumItemSemesters.list.query()
    },
    queryKey: ['curriculum-item-semesters'],
    schema: CurriculumItemSemesterOutputSchema,
    staleTime: STALE_TIME.long,
  })
)

curriculumItemSemesterCollection.createIndex((row) => row.id)
curriculumItemSemesterCollection.createIndex((row) => row.curriculumItemId)
curriculumItemSemesterCollection.createIndex((row) => row.semesterId)
curriculumItemSemesterCollection.createIndex((row) => row.schoolYearId)
curriculumItemSemesterCollection.createIndex((row) => row.gradeLevel)

export const createCurriculumItemSemesterTransaction = () =>
  createTransaction({
    autoCommit: false,
    mutationFn: async (
      params: MutationFnParams<CurriculumItemSemesterOutput>
    ) => {
      await mutationFn(params)
    },
  })
