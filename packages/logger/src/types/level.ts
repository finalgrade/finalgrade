import z from 'zod'

export const PINO_DEFAULT_LOG_LEVELS = {
  // 10: 'trace',
  20: 'debug',
  30: 'info',
  40: 'warn',
  50: 'error',
  60: 'fatal',
} as const

export type LogLevel = keyof typeof PINO_DEFAULT_LOG_LEVELS
export type LogLevelName = (typeof PINO_DEFAULT_LOG_LEVELS)[LogLevel]
const LogLevelMap = new Map<LogLevelName, LogLevel>(
  Object.entries(PINO_DEFAULT_LOG_LEVELS).map(([key, value]) => [
    value,
    Number(key) as LogLevel,
  ])
)

export const getLogLevel = (level: LogLevelName): LogLevel => {
  const logLevel = LogLevelMap.get(level)
  if (!logLevel) {
    throw new Error(`Invalid log level: ${level}`)
  }
  return logLevel
}

export const LogLevelSchema = z
  .enum(Object.keys(PINO_DEFAULT_LOG_LEVELS))
  .transform((level) => Number(level) as LogLevel)

export const LogLevelNameSchema = z.enum(Object.values(PINO_DEFAULT_LOG_LEVELS))
