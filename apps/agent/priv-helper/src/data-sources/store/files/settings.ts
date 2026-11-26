import { merge } from '@repo/utils'
import { ConfigFile } from '@repo/utils/node'
import { FILE_SYSTEM_ENTRIES } from '#priv-helper/library/constant/paths/filesystem-entries.js'
import type { SettingsStore } from '../../../library/context/stores.js'
import {
  DEFAULT_SETTINGS,
  SettingsSchema,
} from '../../../library/entites/settings/settings.js'
import { ensureFileSystemEntry } from '../../../library/helper/create-filesystem-entry.js'

export const createSettingsStore = async (): Promise<SettingsStore> => {
  const agentConfigFileEntry = FILE_SYSTEM_ENTRIES.agentConfig.agentSettingsFile

  await ensureFileSystemEntry(agentConfigFileEntry)

  const agentConfigFile = new ConfigFile({
    filePath: agentConfigFileEntry.path,
    schema: SettingsSchema,
  })

  return {
    get: async () => {
      const settings = await agentConfigFile.read()
      return {
        ...DEFAULT_SETTINGS,
        ...settings,
      }
    },
    update: async (input) => {
      const nextData = await agentConfigFile.write((prev) => merge(prev, input))

      await ensureFileSystemEntry(
        FILE_SYSTEM_ENTRIES.agentConfig.agentSettingsFile
      )

      return {
        ...DEFAULT_SETTINGS,
        ...nextData,
      }
    },
  }
}
