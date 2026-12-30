import {
  type StudentExamComponentOutput,
  StudentExamComponentOutputSchema,
} from '@repo/api/library/services/student-exam-component/dto/output.js'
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

const mutationFn: MutationFn<StudentExamComponentOutput> = async ({
  transaction,
}) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (item) => item.type === 'delete'
  )
  if (deletes.length) {
    await trpc.studentExamComponents.delete.mutate(
      deletes.map(({ modified }) => modified.id)
    )
  }

  if (upserts.length) {
    await trpc.studentExamComponents.upsert.mutate(
      upserts.map(({ modified }) => modified)
    )
  }

  await studentExamComponentCollection.utils.refetch()
}

export const studentExamComponentCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'studentExamComponents',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: (ctx) => {
      const where = parseComparsions<StudentExamComponentOutput>(
        ctx.meta?.loadSubsetOptions?.where
      )
      return trpc.studentExamComponents.list.query({
        examSubjectIds: where.examSubjectId ?? [],
      })
    },
    queryKey: (ctx) => {
      const where = parseComparsions<StudentExamComponentOutput>(ctx.where)
      if (!where.examSubjectId) {
        return ['studentExamComponents']
      }
      return ['studentExamComponents', where.examSubjectId]
    },
    schema: StudentExamComponentOutputSchema,
    staleTime: STALE_TIME.medium,
    syncMode: 'on-demand',
  })
)

studentExamComponentCollection.createIndex((row) => row.id)
studentExamComponentCollection.createIndex((row) => row.examSubjectId)

export const createStudentExamComponentTransaction = () =>
  createTransaction({
    autoCommit: false,
    mutationFn,
  })
