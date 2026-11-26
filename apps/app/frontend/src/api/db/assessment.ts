import type { UpsertAssessmentInput } from '@repo/api/library/services/assessment/dto/input.js'
import {
  type AssessmentOutput,
  AssessmentOutputSchema,
} from '@repo/api/library/services/assessment/dto/output.js'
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
import { parseComparsions } from './helper/parse.js'

const mutationFn: MutationFn<AssessmentOutput> = async ({ transaction }) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (deletes.length) {
    await trpc.assessments.delete.mutate(
      deletes.map(({ modified }) => modified.id)
    )
  }

  if (upserts.length) {
    await trpc.assessments.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          classGroupId: modified.classGroupId,
          displayName: modified.displayName,
          id: modified.id,
          semesterId: modified.semesterId,
          subjectId: modified.subjectId,
          teachingGroupId: modified.teachingGroupId,
          type: modified.type,
          writtenAt: modified.writtenAt,
        } satisfies UpsertAssessmentInput
      })
    )
  }

  await assessmentCollection.utils.refetch()
}

export const assessmentCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'assessments',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: (ctx) => {
      const where = parseComparsions<AssessmentOutput>(
        ctx.meta?.loadSubsetOptions?.where
      )

      if (where.id && where.id.length > 0) {
        return trpc.assessments.list.query({
          ids: where.id,
        })
      }

      const schoolYearId = where.schoolYearId?.[0]

      if (!schoolYearId) {
        throw new Error('schoolYearId is required')
      }

      if (where.classGroupId) {
        return trpc.assessments.list.query({
          group: {
            groupIds: where.classGroupId || [],
            groupType: 'classGroup',
          },
          schoolYearId,
          subjectIds: where.subjectId || [],
        })
      }

      if (where.teachingGroupId) {
        return trpc.assessments.list.query({
          group: {
            groupIds: where.teachingGroupId || [],
            groupType: 'teachingGroup',
          },
          schoolYearId,
          subjectIds: where.subjectId || [],
        })
      }

      return trpc.assessments.list.query({
        group: null,
        schoolYearId,
        subjectIds: where.subjectId || [],
      })
    },
    queryKey: (ctx) => {
      const where = parseComparsions<AssessmentOutput>(ctx.where)

      if (where.id?.length) {
        return ['assessments', 'ids', [...where.id].sort()]
      }

      const schoolYearId = where.schoolYearId?.[0]

      const subjectId = where.subjectId

      const groupId = where.classGroupId?.length
        ? where.classGroupId
        : where.teachingGroupId

      if (!schoolYearId && !subjectId && !groupId) {
        return ['assessments']
      }

      return ['assessments', where.schoolYearId?.[0], where.subjectId, groupId]
    },
    schema: AssessmentOutputSchema,
    staleTime: STALE_TIME.medium,
    syncMode: 'on-demand',
  })
)

assessmentCollection.createIndex((row) => row.id)
assessmentCollection.createIndex((row) => row.semesterId)
assessmentCollection.createIndex((row) => row.subjectId)
assessmentCollection.createIndex((row) => row.classGroupId)
assessmentCollection.createIndex((row) => row.teachingGroupId)
