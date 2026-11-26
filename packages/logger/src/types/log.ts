import type { LogLevel } from './level.js'

export interface LogError {
  name?: Error['name']
  message?: Error['message']
  stack?: Error['stack']
}

export interface LogInput {
  error?: LogError
  msg: string
}

export interface Log extends LogInput {
  level: LogLevel
  pid: number
  hostname: string
  time: number
}
