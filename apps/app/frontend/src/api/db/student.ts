import type { UpsertStudentInput } from '@repo/api/library/services/student/dto/input.js'
import {
  type StudentOutput,
  StudentOutputSchema,
} from '@repo/api/library/services/student/dto/output.js'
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

const mutationFn: MutationFn<StudentOutput> = async ({ transaction }) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (deletes.length) {
    await trpc.students.delete.mutate(
      deletes.map(({ modified }) => modified.id)
    )
  }

  if (upserts.length) {
    await trpc.students.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          active: modified.active,
          birthCountry: modified.birthCountry,
          birthDate: modified.birthDate,
          birthPlace: modified.birthPlace,
          firstName: modified.firstName,
          id: modified.id,
          lastName: modified.lastName,
          nationality: modified.nationality,
        } satisfies UpsertStudentInput
      })
    )
  }

  await studentCollection.utils.refetch()
}

export const studentCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'students',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: () => {
      return trpc.students.list.query()
    },
    queryKey: ['students'],
    schema: StudentOutputSchema,
    staleTime: STALE_TIME.long,
  })
)

studentCollection.createIndex((row) => row.id)
