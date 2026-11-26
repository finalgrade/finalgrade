import type { Context } from '#agent/library/context/index.js'

export const callService = async <T>(
  ctx: Context,
  fn: () => Promise<T>,
  opts?: { exitOnError?: boolean; verbose?: boolean }
): Promise<T> => {
  try {
    return await fn()
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown service error'

    ctx.logger.error(message)

    if (opts?.verbose) {
      ctx.logger.error(
        error instanceof Error ? (error.stack ?? '') : String(error)
      )
    }

    if (opts?.exitOnError ?? true) {
      process.exit(1)
    }

    throw error
  }
}
