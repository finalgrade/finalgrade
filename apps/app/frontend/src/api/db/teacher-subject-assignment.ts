import type { UpsertTeacherSubjectAssignmentInput } from '@repo/api/library/services/teacher-subject-assignment/dto/input.js'
import {
  type TeacherSubjectAssignmentListOutput,
  TeacherSubjectAssignmentListOutputSchema,
} from '@repo/api/library/services/teacher-subject-assignment/dto/output.js'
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

const mutationFn: MutationFn<TeacherSubjectAssignmentListOutput> = async ({
  transaction,
}) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (deletes.length > 0) {
    await trpc.teacherSubjectAssignments.delete.mutate(
      deletes.map(({ modified }) => modified.id)
    )
  }

  if (upserts.length > 0) {
    await trpc.teacherSubjectAssignments.upsert.mutate(
      upserts.map(
        ({ modified }) =>
          ({
            classGroupId: modified.classGroupId,
            id: modified.id,
            semesterId: modified.semesterId,
            subjectId: modified.subjectId,
            teacherId: modified.teacherId,
            teachingGroupId: modified.teachingGroupId,
          }) satisfies UpsertTeacherSubjectAssignmentInput
      )
    )
  }

  await teacherSubjectAssignmentCollection.utils.refetch()
}

export const teacherSubjectAssignmentCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'teacher-subject-assignments',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async ({ meta }) => {
      const where = parseComparsions<TeacherSubjectAssignmentListOutput>(
        meta?.loadSubsetOptions?.where
      )

      const response = await trpc.teacherSubjectAssignments.list.query({
        schoolYearIds: where.schoolYearId || [],
        subjectIds: where.subjectId,
      })

      return response
    },
    queryKey: (ctx) => {
      const where = parseComparsions<TeacherSubjectAssignmentListOutput>(
        ctx.where
      )

      if (!where.schoolYearId) {
        return ['teacher-subject-assignments']
      }

      if (!where.subjectId) {
        return ['teacher-subject-assignments', where.schoolYearId]
      }

      return [
        'teacher-subject-assignments',
        where.schoolYearId,
        where.subjectId,
      ]
    },
    schema: TeacherSubjectAssignmentListOutputSchema,
    staleTime: STALE_TIME.medium,
    syncMode: 'on-demand',
  })
)

teacherSubjectAssignmentCollection.createIndex((row) => row.id)
teacherSubjectAssignmentCollection.createIndex((row) => row.semesterId)
teacherSubjectAssignmentCollection.createIndex((row) => row.schoolYearId)
teacherSubjectAssignmentCollection.createIndex((row) => row.teacherId)
teacherSubjectAssignmentCollection.createIndex((row) => row.classGroupId)
teacherSubjectAssignmentCollection.createIndex((row) => row.subjectId)
teacherSubjectAssignmentCollection.createIndex((row) => row.teachingGroupId)

export const createTeacherSubjectAssignmentTransaction = () =>
  createTransaction({
    autoCommit: false,
    mutationFn: async (
      params: MutationFnParams<TeacherSubjectAssignmentListOutput>
    ) => {
      await mutationFn(params)
    },
  })
