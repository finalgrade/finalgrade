import type { UpsertUserInput } from '@repo/api/library/services/user/inputs/user-input.js'
import {
  type UserOutput,
  UserOutputSchema,
} from '@repo/api/library/services/user/outputs/user.js'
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

const mutationFn: MutationFn<UserOutput> = async ({ transaction }) => {
  const [deletes, upserts] = partition(
    transaction.mutations,
    (m) => m.type === 'delete'
  )

  if (deletes.length) {
    await trpc.users.delete.mutate(deletes.map(({ modified }) => modified.id))
  }

  if (upserts.length) {
    await trpc.users.upsert.mutate(
      upserts.map(({ modified }) => {
        return {
          active: modified.active,
          id: modified.id,
          name: modified.name,
          roles: modified.roles,
        } satisfies UpsertUserInput
      })
    )
  }

  await userCollection.utils.refetch()
}

export const userCollection = createCollection(
  queryCollectionOptions({
    autoIndex: 'eager',
    defaultIndexType: BasicIndex,
    getKey: (item) => item.id,
    id: 'users',
    onDelete: mutationFn,
    onInsert: mutationFn,
    onUpdate: mutationFn,
    queryClient,
    queryFn: async () => {
      const response = await trpc.users.list.query()
      return response
    },
    queryKey: ['users'],
    schema: UserOutputSchema,
    staleTime: STALE_TIME.long,
  })
)

export const createUserTransaction = () =>
  createTransaction({
    autoCommit: false,
    mutationFn: async (params: MutationFnParams<UserOutput>) => {
      await mutationFn(params)
    },
  })

userCollection.createIndex((row) => row.id)
