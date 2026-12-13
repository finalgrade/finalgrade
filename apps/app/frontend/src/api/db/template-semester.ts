import type { UpdateTemplateSemesterInput } from '@repo/api/library/services/template-semesters/dto/input.js'
import {
  type TemplateSemesterOutput,
  TemplateSemesterOutputSchema,
} from '@repo/api/library/services/template-semesters/dto/output.js'
import { queryCollectionOptions } from '@tanstack/query-db-collection'
import {
  BasicIndex,
  createCollection,
  createTransaction,
  type MutationFn,
  type MutationFnParams,
} from '@tanstack/react-db'
import { queryClient } from '@/provider/query.js'
import { trpc } from '../adapters/trpc.js'
import { STALE_TIME } from '../const.js'
import { parseComparsions } from './helper/parse.js'

const mutationFn: MutationFn<TemplateSemesterOutput> = async ({
  transaction,
}) => {
  await trpc.templateSemesters.update.mutate(
    transaction.mutations.map(({ modified }) => {
      return {
        config: modified.config,
        semesterId: modified.semesterId,
        templateName: modified.templateName,
      } satisfies UpdateTemplateSemesterInput
    })
  )

  await templateSemesterCollection.utils.refetch()
}

export const templateSemesterCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'templateSemesters',
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async ({ meta }) => {
      const where = parseComparsions<TemplateSemesterOutput>(
        meta?.loadSubsetOptions?.where
      )

      const schoolYearId = where.schoolYearId?.[0]

      if (!schoolYearId) {
        throw new Error('schoolYearId is required to query template semesters')
      }

      const response = await trpc.templateSemesters.list.query(schoolYearId)
      return response as TemplateSemesterOutput[]
    },
    queryKey: (ctx) => {
      if (!ctx.where) {
        return ['templateSemesters']
      }

      const where = parseComparsions<TemplateSemesterOutput>(ctx.where)

      const schoolYearId = where.schoolYearId?.[0]

      if (!schoolYearId) {
        return ['templateSemesters']
      }

      return ['templateSemesters', schoolYearId]
    },
    schema: TemplateSemesterOutputSchema,
    staleTime: STALE_TIME.long,
    syncMode: 'on-demand',
  })
)

templateSemesterCollection.createIndex((row) => row.id)
templateSemesterCollection.createIndex((row) => row.templateName)
templateSemesterCollection.createIndex((row) => row.semesterId)

export const createTemplateSemesterTransaction = () =>
  createTransaction({
    autoCommit: false,
    mutationFn: async (params: MutationFnParams<TemplateSemesterOutput>) => {
      await mutationFn(params)
    },
  })
