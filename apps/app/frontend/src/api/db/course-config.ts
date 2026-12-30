import type { CourseConfigInput } from '@repo/api/library/services/course-config/dto/input.js'
import {
  type CourseConfigOutput,
  CourseConfigOutputSchema,
} from '@repo/api/library/services/course-config/dto/output.js'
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

const mutationFn: MutationFn<CourseConfigOutput> = async ({ transaction }) => {
  const [, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (upserts.length) {
    await trpc.courseConfigs.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          classGroupId: modified.classGroupId,
          schoolYearId: modified.schoolYearId,
          settings: modified.settings,
          subjectId: modified.subjectId,
          teachingGroupId: modified.teachingGroupId,
        } satisfies CourseConfigInput
      })
    )
  }

  await courseConfigCollection.utils.refetch()
}

export const courseConfigCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'courseConfigs',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async (ctx) => {
      const where = parseComparsions<CourseConfigOutput>(
        ctx.meta?.loadSubsetOptions?.where
      )

      if (!where.schoolYearId?.length) {
        console.error(
          'No schoolYearId provided for courseConfigs query, returning empty array'
        )
        return []
      }

      return trpc.courseConfigs.list.query({
        schoolYearIds: where.schoolYearId,
      })
    },
    queryKey: (ctx) => {
      const where = parseComparsions<CourseConfigOutput>(ctx.where)

      if (!where.schoolYearId?.length) {
        return ['courseConfigs']
      }

      return ['courseConfigs', where.schoolYearId]
    },
    schema: CourseConfigOutputSchema,
    staleTime: STALE_TIME.medium,
    syncMode: 'on-demand',
  })
)

courseConfigCollection.createIndex((row) => row.id)
courseConfigCollection.createIndex((row) => row.schoolYearId)
courseConfigCollection.createIndex((row) => row.subjectId)
courseConfigCollection.createIndex((row) => row.classGroupId)
courseConfigCollection.createIndex((row) => row.teachingGroupId)

export const createCourseConfigTransaction = () =>
  createTransaction({
    autoCommit: false,
    mutationFn: async (params: MutationFnParams<CourseConfigOutput>) => {
      await mutationFn(params)
    },
  })
