import type { SessionOutput } from '@repo/api/library/services/sessions/dto/output.js'
import { useQuery } from '@tanstack/react-query'
import { queryClient } from '@/provider/query.js'
import { router } from '@/router.js'
import { honoClient } from './adapters/hono.js'
import { queryKeys } from './query-keys.js'

const SESSION_STALE_TIME = 1000 * 60 * 60 // 1 hour

export const useSession = () => {
  return useQuery({
    queryFn: queryKeys.session.my.queryFn,
    queryKey: queryKeys.session.my.queryKey,
    staleTime: SESSION_STALE_TIME,
  })
}

export const fetchMySession = async (): Promise<SessionOutput | null> => {
  const session = await queryClient.query({
    queryFn: queryKeys.session.my.queryFn,
    queryKey: queryKeys.session.my.queryKey,
    staleTime: SESSION_STALE_TIME,
  })

  return session
}

const signIn = async (username: string, password: string) => {
  // Replace with your authentication logic
  const response = await honoClient.api.session.login.$post({
    form: {
      password,
      type: 'password',
      username,
    },
  })

  if (response.ok) {
    const data = await response.json()
    queryClient.setQueryData(queryKeys.session.my.queryKey, data)
  } else {
    queryClient.setQueryData(queryKeys.session.my.queryKey, null)
    await router.invalidate()
    throw new Error('Authentication failed')
  }
}

const signOut = async () => {
  await queryClient.setQueryData(queryKeys.session.my.queryKey, null)
  await honoClient.api.session.logout.$post()
  await router.invalidate()
}

export const auth = {
  signIn,
  signOut,
}
