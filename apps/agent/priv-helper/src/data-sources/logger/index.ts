import { join } from 'node:path'
import { Logger } from '@repo/logger/logger.js'
import { FG_AGENT_LOG_DIR } from '#priv-helper/library/constant/paths/base.js'
import type { LoggerContext } from '../../library/context/logger.js'

export const createLoggerContext = async (): Promise<LoggerContext> => {
  const logger = new Logger({
    fileLogging: {
      file: join(FG_AGENT_LOG_DIR, 'warn.log'),
      logLevel: 'warn',
    },
    logLevel: 'info',
  })

  return { logger }
}
