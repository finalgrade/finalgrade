import buildTransport from 'pino-abstract-transport'
import { Youch } from 'youch'
import { chalk } from './chalk.js'
import { IS_PROD } from './const.js'
import { type LogLevelName, PINO_DEFAULT_LOG_LEVELS } from './types/level.js'
import type { Log } from './types/log.js'

const convertLogErrorToError = (error: NonNullable<Log['error']>): Error => {
  const err = new Error(error.message || error.name)

  Object.keys(error).forEach((key) => {
    if (key === 'message') {
      return
    }

    err[key] = error[key]
  })

  return err
}

const LOG_LEVEL_OUTPUT = {
  debug: chalk.gray('DEBUG'),
  error: chalk.red('ERROR'),
  fatal: chalk.bgRed.white('FATAL'),
  info: chalk.green('INFO '),
  warn: chalk.yellow('WARN '),
} satisfies Record<LogLevelName, string>

export default () => {
  return buildTransport(async (source) => {
    for await (const log of source as AsyncIterable<Log>) {
      const { level, time, msg, pid, hostname, ...rest } = log

      const date = new Date(time)

      const formatedTime = chalk.magenta(
        date.toLocaleString('de-DE', {
          hour: '2-digit',
          hour12: false,
          minute: '2-digit',
          second: '2-digit',
        })
      )

      const loglevelName = PINO_DEFAULT_LOG_LEVELS[level]
      const levelOutput = LOG_LEVEL_OUTPUT[loglevelName] ?? String(loglevelName)

      const output: string[] = []
      output.push(`${formatedTime}`)
      output.push(`${chalk.dim('|')} ${levelOutput} ${chalk.dim('|')}`)
      output.push(msg)

      if (Object.keys(rest).length > 0) {
        output.push('\n')

        if (rest.error) {
          if (!IS_PROD) {
            const error = convertLogErrorToError(rest.error)
            const youch = new Youch()
            const ansiOutput = await youch.toANSI(error)
            output.push(ansiOutput)
          } else {
            const errorName = rest.error.name || ''
            const errorMessage = rest.error.message || ''

            if (errorName || errorMessage) {
              output.push(`${chalk.yellow(errorName)}: ${errorMessage}`)
            }
          }
        }
      }

      console.log(output.join(' '))
    }
  })
}
