import type { Context } from '#agent/library/context/index.js'

export const ensureSudo = (ctx: Context) => {
  const isRoot = process.getuid && process.getuid() === 0

  if (!isRoot) {
    ctx.logger.error(
      "This command must be run with elevated privileges (sudo). Please try again with 'sudo'."
    )
    process.exit(1)
  }
}
