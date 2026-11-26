import { statfs } from 'node:fs/promises'

export type DiskSpace = {
  path: string
  totalBytes: number
  freeBytes: number
  usedBytes: number
  usedPercent: number
}

export type InodeSpace = {
  path: string
  totalInodes: number
  freeInodes: number
  usedInodes: number
  usedPercent: number
}

export async function getDiskSpace(path: string): Promise<DiskSpace> {
  if (!path.startsWith('/')) {
    throw new Error('need an absolute path')
  }

  const stats = await statfs(path, { bigint: true })

  const totalBytes = stats.blocks * stats.bsize
  const freeBytes = stats.bavail * stats.bsize
  const usedBytes = totalBytes - freeBytes

  const usedPercent =
    totalBytes === 0n ? 0 : Number((usedBytes * 10_000n) / totalBytes) / 100

  return {
    freeBytes: Number(freeBytes),
    path,
    totalBytes: Number(totalBytes),
    usedBytes: Number(usedBytes),
    usedPercent,
  }
}

export async function getInodeSpace(path: string): Promise<InodeSpace> {
  if (!path.startsWith('/')) {
    throw new Error('need an absolute path')
  }

  const stats = await statfs(path, { bigint: true })

  const totalInodes = stats.files
  const freeInodes = stats.ffree
  const usedInodes = totalInodes - freeInodes

  const usedPercent =
    totalInodes === 0n ? 0 : Number((usedInodes * 10_000n) / totalInodes) / 100

  return {
    freeInodes: Number(freeInodes),
    path,
    totalInodes: Number(totalInodes),
    usedInodes: Number(usedInodes),
    usedPercent,
  }
}
