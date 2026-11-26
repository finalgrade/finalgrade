import type { AppRouter } from '@repo/api/index.js'
import {
  createTRPCClient,
  httpBatchLink,
  httpLink,
  isNonJsonSerializable,
  splitLink,
} from '@trpc/client'
import { getUrl, getXSRFToken } from './adapterHelper.js'

const XSRF_TOKEN = getXSRFToken()

const url = getUrl('/api/trpc')

const getHeaders = () => {
  return {
    'x-csrf-token': XSRF_TOKEN,
  }
}

export const trpc = createTRPCClient<AppRouter>({
  links: [
    splitLink({
      condition: (op) => isNonJsonSerializable(op.input),
      false: httpBatchLink({
        headers: getHeaders,
        url,
      }),
      true: httpLink({
        headers: getHeaders,
        url,
      }),
    }),
  ],
})
