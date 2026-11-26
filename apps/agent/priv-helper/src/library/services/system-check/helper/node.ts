import { runCommand } from '@repo/utils/node'
import { BIN } from '#priv-helper/library/constant/bin.js'

export const getNodeVersion = async (): Promise<string> => {
  const result = await runCommand({
    args: ['-v'],
    command: BIN.node,
  })

  return result.trim()
}

export const getNpmVersion = async (): Promise<string> => {
  const result = await runCommand({
    args: ['-v'],
    command: BIN.npm,
  })

  return result.trim()
}

export const parseNodeMajorVersion = (version: string): number | null => {
  const match = version.trim().match(/^v?(\d+)/)

  if (!match) {
    return null
  }

  return Number(match[1])
}
