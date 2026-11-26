import type { StudentSubjectSemesterInput } from '@repo/api/library/services/student-subject-semester/dto/input.js'
import {
  type StudentSubjectSemesterOutput,
  StudentSubjectSemesterOutputSchema,
} from '@repo/api/library/services/student-subject-semester/dto/output.js'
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

const mutationFn: MutationFn<StudentSubjectSemesterOutput> = async ({
  transaction,
}) => {
  const [, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (upserts.length) {
    await trpc.studentSubjectSemesters.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          achievementLevel: modified.achievementLevel,
          grades: modified.grades,
          semesterId: modified.semesterId,
          studentId: modified.studentId,
          subjectId: modified.subjectId,
        } satisfies StudentSubjectSemesterInput
      })
    )
  }

  await studentSubjectSemesterCollection.utils.refetch()
}

export const studentSubjectSemesterCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'studentSubjectSemesters',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: (ctx) => {
      const where = parseComparsions<StudentSubjectSemesterOutput>(
        ctx.meta?.loadSubsetOptions?.where
      )

      return trpc.studentSubjectSemesters.list.query({
        semesterIds: where.semesterId || [],
        studentIds: where.studentId || [],
        subjectIds: where.subjectId || [],
      })
    },
    queryKey: (ctx) => {
      const where = parseComparsions<StudentSubjectSemesterOutput>(ctx.where)

      if (!where.semesterId || !where.subjectId || !where.studentId) {
        return ['studentSubjectSemesters']
      }

      return [
        'studentSubjectSemesters',
        where.semesterId,
        where.subjectId,
        where.studentId,
      ]
    },
    schema: StudentSubjectSemesterOutputSchema,
    staleTime: STALE_TIME.medium,
    syncMode: 'on-demand',
  })
)

studentSubjectSemesterCollection.createIndex((row) => row.id)
studentSubjectSemesterCollection.createIndex((row) => row.semesterId)
studentSubjectSemesterCollection.createIndex((row) => row.subjectId)
studentSubjectSemesterCollection.createIndex((row) => row.studentId)

export const createStudentSubjectSemesterTransaction = () =>
  createTransaction({
    autoCommit: false,
    mutationFn: async (
      params: MutationFnParams<StudentSubjectSemesterOutput>
    ) => {
      await mutationFn(params)
    },
  })
