import { join } from 'node:path'

export const SQLITE3_BINARY =
  process.platform === 'win32'
    ? join(import.meta.dirname, 'bin/sqlite3.exe')
    : 'sqlite3'
