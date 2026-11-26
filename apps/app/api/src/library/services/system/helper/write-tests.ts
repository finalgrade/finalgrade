import crypto from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'

export async function assertWritableDirectory(dir: string) {
  await fs.mkdir(dir, { recursive: true })

  const file = path.join(
    dir,
    `.write-test-${process.pid}-${Date.now()}-${crypto.randomUUID()}`
  )

  await fs.writeFile(file, 'ok', { flag: 'wx' })
  const content = await fs.readFile(file, 'utf8')

  if (content !== 'ok') {
    throw new Error(`Write test failed for ${dir}`)
  }

  await fs.unlink(file)
}

export async function assertAtomicWriteDirectory(dir: string) {
  await fs.mkdir(dir, { recursive: true })

  const id = `${process.pid}-${Date.now()}-${crypto.randomUUID()}`
  const tmp = path.join(dir, `.write-test-${id}.tmp`)
  const final = path.join(dir, `.write-test-${id}.done`)

  await fs.writeFile(tmp, 'ok', { flag: 'wx' })
  await fs.rename(tmp, final)
  await fs.unlink(final)
}
