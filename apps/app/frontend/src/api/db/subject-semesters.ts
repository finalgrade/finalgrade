import type {
  SubjectSemesterDeleteInput,
  SubjectSemesterUpsertInput,
} from '@repo/api/library/services/subject-semester/dto/input.js'
import {
  type SubjectSemesterOutput,
  SubjectSemesterOutputSchema,
} from '@repo/api/library/services/subject-semester/dto/output.js'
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

const mutationFn: MutationFn<SubjectSemesterOutput> = async ({
  transaction,
}) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (deletes.length) {
    await trpc.subjectSemesters.delete.mutate(
      deletes.map(({ modified }) => {
        return {
          curriculumItemId: modified.curriculumItemId,
          educationTrack: modified.educationTrack,
          gradeLevel: modified.gradeLevel,
          semesterId: modified.semesterId,
          subjectId: modified.subjectId,
        } satisfies SubjectSemesterDeleteInput
      })
    )
  }

  if (upserts.length) {
    await trpc.subjectSemesters.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          active: modified.active,
          bilingual: modified.bilingual,
          calculationScope: modified.calculationScope,
          calculationSettingsId: modified.calculationSettingsId,
          curriculumItemId: modified.curriculumItemId,
          educationTrack: modified.educationTrack,
          examEnabled: modified.examEnabled,
          graded: modified.graded,
          gradeLevel: modified.gradeLevel,
          reportComment: modified.reportComment,
          semesterId: modified.semesterId,
          subjectId: modified.subjectId,
        } satisfies SubjectSemesterUpsertInput
      })
    )
  }

  await subjectSemesterCollection.utils.refetch()
}

export const subjectSemesterCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'subject-semesters',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async () => {
      return trpc.subjectSemesters.list.query()
    },
    queryKey: ['subject-semesters'],
    schema: SubjectSemesterOutputSchema,
    staleTime: STALE_TIME.long,
  })
)

subjectSemesterCollection.createIndex((row) => row.id)
subjectSemesterCollection.createIndex((row) => row.curriculumItemId)
subjectSemesterCollection.createIndex((row) => row.semesterId)
subjectSemesterCollection.createIndex((row) => row.schoolYearId)
subjectSemesterCollection.createIndex((row) => row.subjectId)
subjectSemesterCollection.createIndex((row) => row.gradeLevel)

export const createSubjectSemesterTransaction = () =>
  createTransaction({
    autoCommit: false,
    mutationFn: async (params: MutationFnParams<SubjectSemesterOutput>) => {
      await mutationFn(params)
    },
  })
