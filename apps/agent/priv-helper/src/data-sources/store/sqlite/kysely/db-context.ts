import { AsyncLocalStorage } from 'node:async_hooks'
import type { KyselyDbConnection } from './db.js'

const als = new AsyncLocalStorage<KyselyDbConnection>()

export const withDbConnection = <T>(
  conn: KyselyDbConnection,
  fn: () => Promise<T>
) => als.run(conn, fn)

// Stand-in for a real connection: every call is forwarded to the transaction active in ALS, or to the base connection outside of one.
export const createDbConnectionProxy = (
  fallback: KyselyDbConnection
): KyselyDbConnection =>
  new Proxy(fallback as object, {
    get: (_target, prop) => {
      const conn = als.getStore() ?? fallback
      const value = Reflect.get(conn, prop, conn)
      return typeof value === 'function' ? value.bind(conn) : value
    },
  }) as KyselyDbConnection
