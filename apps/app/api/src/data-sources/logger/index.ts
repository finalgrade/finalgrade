import { join } from 'node:path'
import { Logger } from '@repo/logger/logger.js'
import type { LoggerContext } from '#api/library/context/logger.js'
import type { SystemContext } from '../../library/context/system/system-ctx.js'

export const createLoggerContext = async (
  systemCtx: SystemContext
): Promise<LoggerContext> => {
  const logger = new Logger({
    fileLogging: {
      file: join(systemCtx.paths.logDir, 'warn.log'),
      logLevel: 'warn',
    },
    logLevel: systemCtx.logLevel || 'info',
  })

  return { logger }
}
