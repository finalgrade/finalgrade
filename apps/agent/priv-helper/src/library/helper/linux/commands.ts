import { tryCatch } from '@repo/utils'
import { runCommand } from '@repo/utils/node'
import { BIN } from '#priv-helper/library/constant/bin.js'

export const getUid = async (userName: string): Promise<number | null> => {
  const output = await tryCatch(() =>
    runCommand({
      args: ['-u', userName],
      command: BIN.id,
    })
  )

  if (output.error) {
    return null
  }

  const uid = Number.parseInt(output.value, 10)

  if (Number.isNaN(uid)) {
    return null
  }

  return uid
}

export const getGid = async (groupName: string): Promise<number | null> => {
  const output = await tryCatch(() =>
    runCommand({
      args: ['group', groupName],
      command: BIN.getent,
    })
  )

  if (output.error) {
    return null
  }

  const parts = output.value.split(':')

  if (parts.length < 3) {
    return null
  }

  const gid = Number.parseInt(parts[2], 10)

  if (Number.isNaN(gid)) {
    return null
  }

  return gid
}

export const ensureLinuxUser = async (
  userAndGroupName: string
): Promise<{
  created: boolean
}> => {
  const uId = await getUid(userAndGroupName)
  const gId = await getGid(userAndGroupName)

  if (uId !== null) {
    return { created: false }
  }

  if (gId !== null) {
    throw new Error(`Group ${userAndGroupName} already exists`)
  }

  await runCommand({
    args: [
      '--user-group', // create a group with the same name as the user
      '--no-create-home', // do not create home directory for the user
      '--shell',
      '/usr/sbin/nologin', // disable login for the user
      userAndGroupName, // last argument is the username
    ],
    command: BIN.useradd,
  })

  const uIdAfterCreation = await getUid(userAndGroupName)

  if (uIdAfterCreation === null) {
    throw new Error(`Failed to create user ${userAndGroupName}`)
  }

  const gIdAfterCreation = await getGid(userAndGroupName)

  if (gIdAfterCreation === null) {
    throw new Error(`Failed to create group ${userAndGroupName}`)
  }

  return { created: true }
}

export const deleteLinuxUserAndGroup = async (
  userAndGroupName: string
): Promise<void> => {
  const uId = await getUid(userAndGroupName)

  if (uId === null) {
    return
  }

  await runCommand({
    args: ['-r', userAndGroupName],
    command: BIN.userdel,
  })

  const uIdAfterDeletion = await getUid(userAndGroupName)

  if (uIdAfterDeletion !== null) {
    throw new Error(`Failed to delete user ${userAndGroupName}`)
  }

  const gId = await getGid(userAndGroupName)

  if (gId === null) {
    return
  }

  await runCommand({
    args: ['-r', userAndGroupName],
    command: BIN.groupdel,
  })

  const gIdAfterDeletion = await getGid(userAndGroupName)

  if (gIdAfterDeletion !== null) {
    throw new Error(`Failed to delete group ${userAndGroupName}`)
  }
}

interface LinuxUserInformation {
  uid: number
  gid: number
  homeDirectory: string | null
  loginShell: string
  hasHomeDirectory: boolean
  hasLoginShell: boolean
}

export const getLinuxUserInformation = async (
  userName: string
): Promise<LinuxUserInformation | null> => {
  const output = await tryCatch(() =>
    runCommand({
      args: ['passwd', userName],
      command: BIN.getent,
    })
  )

  if (output.error) {
    return null
  }

  const parts = output.value.split(':')

  if (parts.length < 7) {
    return null
  }

  const uid = Number.parseInt(parts[2], 10)
  const gid = Number.parseInt(parts[3], 10)
  const homeDirectory = parts[5].trim()
  const loginShell = parts[6].trim()

  return {
    gid,
    hasHomeDirectory: homeDirectory !== '/nonexistent',
    hasLoginShell: loginShell !== '/usr/sbin/nologin',
    homeDirectory,
    loginShell,
    uid,
  }
}
