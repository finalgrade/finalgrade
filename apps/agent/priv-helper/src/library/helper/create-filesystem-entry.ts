import { chmod, chown, lstat, stat } from 'node:fs/promises'
import { ensureDir, ensureFile } from 'fs-extra/esm'
import type { FileSystemEntry } from '../constant/paths/types.js'
import { getGid, getUid } from './linux/commands.js'

const createPermissionNumber = (
  permission: FileSystemEntry['permissions']
): number => {
  const { owner, group, others } = permission

  const ownerStr = owner.toString(8)
  const groupStr = group.toString(8)
  const othersStr = others.toString(8)

  return Number.parseInt(`${ownerStr}${groupStr}${othersStr}`, 8)
}

export const ensureFileSystemEntry = async (
  entry: FileSystemEntry
): Promise<{
  created: boolean
}> => {
  const { path, permissions, owner } = entry

  const uid = await getUid(owner.userName)
  const gid = await getGid(owner.groupName)

  if (uid === null || gid === null) {
    throw new Error(
      `Failed to get uid or gid for user: ${owner.userName} or group: ${owner.groupName}`
    )
  }

  const permissionNumber = createPermissionNumber(permissions)

  const stats = await lstat(path).catch(() => null)

  if (stats?.isSymbolicLink()) {
    throw new Error(`Refusing to modify permissions through a symlink: ${path}`)
  }

  if (entry.type === 'directory' && !stats?.isDirectory()) {
    await ensureDir(path, {
      mode: permissionNumber,
    })
  }

  if (entry.type === 'file' && !stats?.isFile()) {
    await ensureFile(path)
  }

  await chmod(path, permissionNumber)
  await chown(path, uid, gid)

  return {
    created: !stats,
  }
}

export const checkFileSystemEntry = async (
  entry: FileSystemEntry
): Promise<{
  hasCorrectPermissions: boolean
  hasCorrectOwnership: boolean
  exists: boolean
}> => {
  const entryStat = await stat(entry.path).catch(() => null)

  if (!entryStat) {
    return {
      exists: false,
      hasCorrectOwnership: false,
      hasCorrectPermissions: false,
    }
  }

  const hasCorrectPermissions =
    (entryStat.mode & 0o777) === createPermissionNumber(entry.permissions)

  const uid = await getUid(entry.owner.userName)
  const gid = await getGid(entry.owner.groupName)

  if (uid === null || gid === null) {
    return {
      exists: true,
      hasCorrectOwnership: false,
      hasCorrectPermissions,
    }
  }

  const hasCorrectOwnership = entryStat.uid === uid && entryStat.gid === gid

  return {
    exists: true,
    hasCorrectOwnership,
    hasCorrectPermissions,
  }
}
