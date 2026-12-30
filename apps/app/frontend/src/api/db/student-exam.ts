import {
  type StudentExamOutput,
  StudentExamOutputSchema,
} from '@repo/api/library/services/student-exam/dto/output.js'
import { queryCollectionOptions } from '@tanstack/query-db-collection'
import {
  BasicIndex,
  createCollection,
  createTransaction,
  type MutationFn,
} from '@tanstack/react-db'
import { queryClient } from '@/provider/query.js'
import { trpc } from '../adapters/trpc.js'
import { STALE_TIME } from '../const.js'
import { parseComparsions } from './helper/parse.js'

const mutationFn: MutationFn<StudentExamOutput> = async ({ transaction }) => {
  await trpc.studentExams.upsert.mutate(
    transaction.mutations.map(({ modified }) => modified)
  )
  await studentExamCollection.utils.refetch()
}

export const studentExamCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'studentExams',
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: (ctx) => {
      const where = parseComparsions<StudentExamOutput>(
        ctx.meta?.loadSubsetOptions?.where
      )

      const schoolYearIds = where.schoolYearId

      if (schoolYearIds?.length !== 1) {
        throw new Error('Exactly one schoolYearId is required')
      }

      return trpc.studentExams.list.query({
        schoolYearId: schoolYearIds[0],
        studentIds: where.studentId ?? [],
      })
    },
    queryKey: (ctx) => {
      const where = parseComparsions<StudentExamOutput>(ctx.where)
      if (!where.schoolYearId && !where.studentId) {
        return ['studentExams']
      }
      return ['studentExams', where.schoolYearId, where.studentId]
    },
    schema: StudentExamOutputSchema,
    staleTime: STALE_TIME.medium,
    syncMode: 'on-demand',
  })
)

studentExamCollection.createIndex((row) => row.id)
studentExamCollection.createIndex((row) => row.schoolYearId)
studentExamCollection.createIndex((row) => row.semesterId)
studentExamCollection.createIndex((row) => row.studentId)

export const createStudentExamTransaction = () =>
  createTransaction({
    autoCommit: false,
    mutationFn,
  })
