import { sleep } from '@repo/utils'
import pino from 'pino'
import consoleTransport from './console-transport.js'
import { IS_PROD } from './const.js'
import type { LogLevelName } from './types/level.js'
import type { LogInput } from './types/log.js'

export interface LoggerOptions {
  logLevel?: LogLevelName
  fileLogging?: {
    file: string
    logLevel: LogLevelName
  }
}

export class Logger {
  private pino: pino.Logger

  public constructor(options?: LoggerOptions) {
    const streams: pino.StreamEntry[] = [
      { level: 'info', stream: consoleTransport() },
    ]

    if (IS_PROD && options?.fileLogging) {
      streams.push({
        level: 'warn',
        stream: pino.destination({
          dest: options.fileLogging.file,
          mkdir: true,
        }),
      })
    }

    this.pino = pino(
      {
        errorKey: 'error',
        level: options?.logLevel || 'info',
      },
      pino.multistream(streams)
    )

    process.on('uncaughtException', (err) => {
      this.handleFatalError(err)
    })

    process.on('unhandledRejection', (reason) => {
      this.handleFatalError(
        reason instanceof Error ? reason : new Error(String(reason))
      )
    })
  }

  private handleFatalError(error: Error) {
    this.fatal('Uncaught Exception:', error)
    this.pino.flush(async () => {
      // wait for all logs to be written
      await sleep(1000)
      process.exit(1)
    })
  }

  public debug(msg: string) {
    this.pino.debug(msg)
  }

  public info(msg: string) {
    this.pino.info(msg)
  }

  public warn(msg: string) {
    this.pino.warn(msg)
  }

  public error(msg: string, error?: Error) {
    const log: LogInput = { error, msg }
    this.pino.error(log)
  }

  public fatal(msg: string, error?: Error) {
    const log: LogInput = { error, msg }
    this.pino.fatal(log)
  }

  public async flush() {
    await new Promise<void>((resolve, reject) => {
      this.pino.flush((err) => (err ? reject(err) : resolve()))
    })
  }
}
