/** biome-ignore-all lint/suspicious/noAssignInExpressions: <explanation> */
import { spawn } from 'node:child_process'
import { createWriteStream } from 'node:fs'
import { finished } from 'node:stream/promises'
import { SQLITE3_BINARY } from '../sqlite3.js'

// Using spawn to avoid buffering large outputs into memory.
export const runSqliteDump = async (
  dbFile: string,
  options: string,
  outFile?: string
): Promise<string> => {
  const child = spawn(SQLITE3_BINARY, [dbFile, options], { shell: false })

  let stderr = ''

  child.stderr?.on('data', (d) => (stderr += d.toString()))

  if (outFile) {
    const ws = createWriteStream(outFile, { encoding: 'utf-8' })
    child.stdout?.pipe(ws)

    const code: number = await new Promise((resolve, reject) => {
      child.on('error', reject)
      child.on('close', resolve)
    })
    await finished(ws)

    if (code !== 0) {
      throw new Error(stderr || `sqlite3 exited with code ${code}`)
    }
    return ''
  }

  let result = ''
  child.stdout?.on('data', (d) => (result += d.toString()))

  const code: number = await new Promise((resolve, reject) => {
    child.on('error', reject)
    child.on('close', resolve)
  })

  if (code !== 0) {
    throw new Error(stderr || `sqlite3 exited with code ${code}`)
  }
  return result
}
