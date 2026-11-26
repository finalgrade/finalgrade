import { password } from '@inquirer/prompts'
import { generateKeyFiles } from '../src/helper/generate-keys.js'

const passphrase = await password({
  mask: '*',
  message: 'Enter a passphrase to encrypt the private key:',
  validate: (input) => {
    if (input.length < 8) {
      return 'Passphrase must be at least 8 characters long.'
    }
    return true
  },
})

console.log('Generating key pair...')
await generateKeyFiles(passphrase)

console.log('New key was added to the key file.')
