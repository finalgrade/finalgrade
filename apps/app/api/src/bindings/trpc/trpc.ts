import { initTRPC } from '@trpc/server'
import type { Library } from '#api/library/services/index.js'

export interface TRPCContext {
  lib: Library
}

export const t = initTRPC.context<TRPCContext>().create({
  // avoid sendind error stack to the client
  isDev: false,
})
