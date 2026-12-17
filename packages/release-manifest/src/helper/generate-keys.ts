import { generateKeyPairSync } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { parse } from 'node:path'
import { ensureDir } from 'fs-extra/esm'
import { PRIVATE_KEY_FILE, PUBLIC_KEY_FILE } from '../constants/paths.js'
import {
  PrivateReleaseKeyRecordSchema,
  PublicReleaseKeySchema,
} from '../types/key-file.js'

export const generateKeyFiles = async (passphrase: string): Promise<void> => {
  const algorithm = 'ml-dsa-65' as const
  const { privateKey, publicKey } = generateKeyPairSync(algorithm)

  await ensureDir(parse(PRIVATE_KEY_FILE).dir)

  await writeFile(
    PRIVATE_KEY_FILE,
    JSON.stringify(
      PrivateReleaseKeyRecordSchema.decode({
        algorithm,
        privateKey: privateKey.export({
          cipher: 'aes-256-cbc',
          format: 'pem',
          passphrase,
          type: 'pkcs8',
        }),
      }),
      null,
      2
    )
  )

  await writeFile(
    PUBLIC_KEY_FILE,
    JSON.stringify(
      PublicReleaseKeySchema.decode({
        algorithm,
        publicKey: publicKey.export({
          format: 'pem',
          type: 'spki',
        }),
      }),
      null,
      2
    )
  )
}
