import { generateKeyPairSync } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import {
  PRIVATE_SIGNING_KEYS_FILE,
  PUBLIC_SIGNING_KEYS_FILE,
} from '../../constants/paths.js'
import { createSigningKeyId } from '../../types/signing-key-id.js'
import {
  PrivateSigningKeysSchema,
  PublicSigningKeysSchema,
} from '../../types/signing-keys.js'
import {
  getLicenseSigningPrivateKeys,
  getLicenseSigningPublicKeys,
} from './get-signing-keys.js'

export const generateKeyFile = async (passphrase: string): Promise<void> => {
  const privateSignKeys = await getLicenseSigningPrivateKeys()
  const publicSignKeys = await getLicenseSigningPublicKeys()

  const { privateKey, publicKey } = generateKeyPairSync('ml-dsa-65')
  const keyId = createSigningKeyId(new Date())

  if (privateSignKeys.has(keyId) || publicSignKeys.has(keyId)) {
    throw new Error(`Key with id ${keyId} already exists`)
  }

  privateSignKeys.set(keyId, {
    algorithm: 'ml-dsa-65',
    privateKey: privateKey.export({
      cipher: 'aes-256-cbc',
      format: 'pem',
      passphrase,
      type: 'pkcs8',
    }),
  })

  publicSignKeys.set(keyId, {
    algorithm: 'ml-dsa-65',
    publicKey: publicKey.export({
      format: 'pem',
      type: 'spki',
    }),
  })

  await writeFile(
    PRIVATE_SIGNING_KEYS_FILE,
    PrivateSigningKeysSchema.toStore(
      {
        keys: Object.fromEntries(privateSignKeys),
      },
      'readable'
    )
  )

  await writeFile(
    PUBLIC_SIGNING_KEYS_FILE,
    PublicSigningKeysSchema.toStore(
      {
        keys: Object.fromEntries(publicSignKeys),
      },
      'readable'
    )
  )
}
