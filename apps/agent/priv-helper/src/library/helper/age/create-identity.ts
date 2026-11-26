import { generateHybridIdentity, identityToRecipient } from 'age-encryption'

export const createAgeIdentity = async (): Promise<{
  publicRecipient: string
  secretIdentity: string
}> => {
  const identity = await generateHybridIdentity()
  const recipient = await identityToRecipient(identity)

  return {
    publicRecipient: recipient,
    secretIdentity: identity,
  }
}
