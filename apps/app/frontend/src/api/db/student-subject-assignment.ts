import type { UpsertStudentSubjectAssignmentInput } from '@repo/api/library/services/student-subject-assigments/dto/input.js'
import {
  type StudentSubjectAssignmentOutput,
  StudentSubjectAssignmentOutputSchema,
} from '@repo/api/library/services/student-subject-assigments/dto/output.js'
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
import { parseComparsions } from './helper/parse.js'

const mutationFn: MutationFn<StudentSubjectAssignmentOutput> = async ({
  transaction,
}) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (upserts.length) {
    await trpc.studentSubjectAssignments.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          curriculumItemId: modified.curriculumItemId,
          semesterId: modified.semesterId,
          studentId: modified.studentId,
          subjectId: modified.subjectId,
          teachingGroupId: modified.teachingGroupId,
        } satisfies UpsertStudentSubjectAssignmentInput
      })
    )
  }

  if (deletes.length) {
    throw new Error('Deleting student subject assignments is not supported yet')
  }

  await studentSubjectAssignmentCollection.utils.refetch()
}

export const studentSubjectAssignmentCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'studentSubjectAssignments',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async ({ meta }) => {
      const where = parseComparsions<StudentSubjectAssignmentOutput>(
        meta?.loadSubsetOptions?.where
      )

      const schoolYearId = where.schoolYearId?.[0]

      if (!schoolYearId) {
        throw new Error('schoolYearId is required')
      }

      const response = await trpc.studentSubjectAssignments.list.query({
        schoolYearId,
      })

      return response
    },
    queryKey: (ctx) => {
      const where = parseComparsions<StudentSubjectAssignmentOutput>(ctx.where)

      if (!where.schoolYearId || !where.studentId) {
        return ['studentSubjectAssignments']
      }

      return ['studentSubjectAssignments', where.schoolYearId]
    },
    schema: StudentSubjectAssignmentOutputSchema,
    staleTime: STALE_TIME.medium,
    syncMode: 'on-demand',
  })
)

studentSubjectAssignmentCollection.createIndex((row) => row.id)
studentSubjectAssignmentCollection.createIndex((row) => row.studentId)
studentSubjectAssignmentCollection.createIndex((row) => row.semesterId)
studentSubjectAssignmentCollection.createIndex((row) => row.schoolYearId)
studentSubjectAssignmentCollection.createIndex((row) => row.subjectId)
studentSubjectAssignmentCollection.createIndex((row) => row.teachingGroupId)
studentSubjectAssignmentCollection.createIndex((row) => row.curriculumItemId)

export const createStudentSubjectAssignmentTransaction = () =>
  createTransaction({
    autoCommit: false,
    mutationFn: async (
      params: MutationFnParams<StudentSubjectAssignmentOutput>
    ) => {
      await mutationFn(params)
    },
  })
