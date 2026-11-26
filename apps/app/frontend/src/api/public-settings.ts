import type { PublicSettingsOutput } from '@repo/api/library/services/settings/output/settings.js'
import { useQuery } from '@tanstack/react-query'
import { queryClient } from '@/provider/query.js'
import { queryKeys } from './query-keys.js'

const SESSION_STALE_TIME = Number.POSITIVE_INFINITY

export const usePublicSettings = () => {
  return useQuery({
    ...queryKeys.settings.public,
    staleTime: SESSION_STALE_TIME,
  })
}

export const fetchPublicSettings = async (): Promise<PublicSettingsOutput> => {
  return queryClient.query({
    queryFn: queryKeys.settings.public.queryFn,
    queryKey: queryKeys.settings.public.queryKey,
    staleTime: SESSION_STALE_TIME,
  })
}

export const refetchPublicSettings = async () => {
  await queryClient.refetchQueries({
    queryKey: queryKeys.settings.public.queryKey,
  })
}
