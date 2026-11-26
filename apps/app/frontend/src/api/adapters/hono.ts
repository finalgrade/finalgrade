import type { HonoAppType } from '@repo/api/bindings/trpc/server/index.js'
import { hc } from 'hono/client'
import { getUrl } from './adapterHelper.js'

export const API_URL = getUrl()

export const honoClient = hc<HonoAppType>(API_URL, {
  init: {
    credentials: 'include',
  },
})
