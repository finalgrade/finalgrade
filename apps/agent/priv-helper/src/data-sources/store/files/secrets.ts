import { ConfigFile } from '@repo/utils/node'
import { FILE_SYSTEM_ENTRIES } from '#priv-helper/library/constant/paths/filesystem-entries.js'
import type {
  AgentSecretsStore,
  RootSecretsStore,
} from '../../../library/context/stores.js'
import {
  AgentSecretsSchema,
  RootSecretsSchema,
} from '../../../library/entites/secrets/secrets.js'
import { ensureFileSystemEntry } from '../../../library/helper/create-filesystem-entry.js'

export const createAgentSecretsStore = async (): Promise<AgentSecretsStore> => {
  const agentSecretsFileEntry = FILE_SYSTEM_ENTRIES.agentConfig.secretsAgentFile

  await ensureFileSystemEntry(agentSecretsFileEntry)

  const agentSecretsFile = new ConfigFile({
    filePath: agentSecretsFileEntry.path,
    schema: AgentSecretsSchema,
  })

  return {
    get: async () => {
      const secrets = await agentSecretsFile.read()
      return secrets
    },
    set: async (input) => {
      const nextData = await agentSecretsFile.write(() => {
        return input
      })

      await ensureFileSystemEntry(
        FILE_SYSTEM_ENTRIES.agentConfig.secretsAgentFile
      )

      return nextData
    },
  }
}

export const createRootSecretsStore = async (): Promise<RootSecretsStore> => {
  const rootSecretsFileEntry = FILE_SYSTEM_ENTRIES.agentConfig.secretsRootFile

  await ensureFileSystemEntry(rootSecretsFileEntry)

  const rootSecretsFile = new ConfigFile({
    filePath: rootSecretsFileEntry.path,
    schema: RootSecretsSchema,
  })

  return {
    get: async () => {
      const secrets = await rootSecretsFile.read()
      return secrets
    },
    set: async (input) => {
      const nextData = await rootSecretsFile.write(() => {
        return {
          age: null,
          sharedSecret: '',
          ...input,
        }
      })

      await ensureFileSystemEntry(
        FILE_SYSTEM_ENTRIES.agentConfig.secretsRootFile
      )
      return nextData
    },
  }
}
