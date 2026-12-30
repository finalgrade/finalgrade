import {
  type StudentExamSubjectOutput,
  StudentExamSubjectOutputSchema,
} from '@repo/api/library/services/student-exam-subject/dto/output.js'
import { queryCollectionOptions } from '@tanstack/query-db-collection'
import {
  BasicIndex,
  createCollection,
  createTransaction,
  type MutationFn,
} from '@tanstack/react-db'
import { partition } from 'remeda'
import { queryClient } from '@/provider/query.js'
import { trpc } from '../adapters/trpc.js'
import { STALE_TIME } from '../const.js'
import { parseComparsions } from './helper/parse.js'
import { studentExamComponentCollection } from './student-exam-component.js'

const mutationFn: MutationFn<StudentExamSubjectOutput> = async ({
  transaction,
}) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (item) => item.type === 'delete'
  )

  if (deletes.length) {
    await trpc.studentExamSubjects.delete.mutate(
      deletes.map(({ modified }) => modified.id)
    )
  }

  if (upserts.length) {
    await trpc.studentExamSubjects.upsert.mutate(
      upserts.map(({ modified }) => modified)
    )
  }

  await studentExamSubjectCollection.utils.refetch()

  if (deletes.length) {
    await studentExamComponentCollection.utils.refetch()
  }
}

export const studentExamSubjectCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'studentExamSubjects',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: (ctx) => {
      const where = parseComparsions<StudentExamSubjectOutput>(
        ctx.meta?.loadSubsetOptions?.where
      )
      return trpc.studentExamSubjects.list.query({
        examIds: where.examId ?? [],
        subjectIds: where.subjectId,
      })
    },
    queryKey: (ctx) => {
      const where = parseComparsions<StudentExamSubjectOutput>(ctx.where)
      if (!where.examId && !where.subjectId) {
        return ['studentExamSubjects']
      }
      return ['studentExamSubjects', where.examId, where.subjectId]
    },
    schema: StudentExamSubjectOutputSchema,
    staleTime: STALE_TIME.medium,
    syncMode: 'on-demand',
  })
)

studentExamSubjectCollection.createIndex((row) => row.id)
studentExamSubjectCollection.createIndex((row) => row.examId)
studentExamSubjectCollection.createIndex((row) => row.subjectId)

export const createStudentExamSubjectTransaction = () =>
  createTransaction({
    autoCommit: false,
    mutationFn,
  })
