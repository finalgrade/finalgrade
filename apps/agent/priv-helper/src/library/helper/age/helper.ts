import { createReadStream, createWriteStream } from 'node:fs'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import * as age from 'age-encryption'

export const encryptStreamWithAge = async ({
  input,
  outputFilePath,
  publicRecipients,
}: {
  input: Readable
  outputFilePath: string
  publicRecipients: string[]
}): Promise<void> => {
  const encrypter = new age.Encrypter()

  publicRecipients.forEach((recipient) => {
    encrypter.addRecipient(recipient)
  })

  const encrypted = await encrypter.encrypt(
    Readable.toWeb(input) as ReadableStream<Uint8Array>
  )

  await pipeline(
    Readable.fromWeb(encrypted),
    createWriteStream(outputFilePath, {
      flags: 'wx', // 'wx' fails instead of following a symlink or overwriting an existing file
      mode: 0o600,
    })
  )
}

export const createAgeDecryptStream = async ({
  inputFilePath,
  privateIdentities,
}: {
  inputFilePath: string
  privateIdentities: string[]
}): Promise<Readable> => {
  const decrypter = new age.Decrypter()

  privateIdentities.forEach((secretIdentity) => {
    decrypter.addIdentity(secretIdentity)
  })

  const inputStream = createReadStream(inputFilePath)

  const decrypted = await decrypter.decrypt(
    Readable.toWeb(inputStream) as ReadableStream<Uint8Array>
  )

  return Readable.fromWeb(decrypted)
}

export const encryptStringWithAge = async ({
  input,
  publicRecipients,
}: {
  input: string
  publicRecipients: string[]
}): Promise<string> => {
  const encrypter = new age.Encrypter()

  publicRecipients.forEach((recipient) => {
    encrypter.addRecipient(recipient)
  })

  const encrypted = await encrypter.encrypt(input)

  return Buffer.from(encrypted).toString('base64')
}

export const decryptStringWithAge = async ({
  input,
  privateIdentities,
}: {
  input: string
  privateIdentities: string[]
}): Promise<string> => {
  const decrypter = new age.Decrypter()

  privateIdentities.forEach((secretIdentity) => {
    decrypter.addIdentity(secretIdentity)
  })

  const encryptedBuffer = Buffer.from(input, 'base64')
  const decrypted = await decrypter.decrypt(encryptedBuffer)

  return Buffer.from(decrypted).toString('utf-8')
}
