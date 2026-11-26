import type { UpsertTeacherInput } from '@repo/api/library/services/teacher/inputs/teacher.js'
import {
  type TeacherOutput,
  TeacherOutputSchema,
} from '@repo/api/library/services/teacher/outputs/teacher.js'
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

const mutationFn: MutationFn<TeacherOutput> = async ({ transaction }) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (deletes.length) {
    await trpc.teachers.delete.mutate(
      deletes.map(({ modified }) => modified.id)
    )
  }

  if (upserts.length) {
    await trpc.teachers.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          academicTitle: modified.academicTitle,
          alias: modified.alias,
          firstName: modified.firstName,
          id: modified.id,
          lastName: modified.lastName,
          salutation: modified.salutation,
          subjectIds: modified.subjectIds,
          userId: modified.userId,
        } satisfies UpsertTeacherInput
      })
    )
  }

  await teacherCollection.utils.refetch()
}

export const teacherCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'teachers',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async () => {
      const response = await trpc.teachers.list.query()
      return response
    },
    queryKey: ['teachers'],
    schema: TeacherOutputSchema,
    staleTime: STALE_TIME.long,
  })
)

teacherCollection.createIndex((row) => row.id)
