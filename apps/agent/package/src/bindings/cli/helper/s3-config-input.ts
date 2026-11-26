import { input, password } from '@inquirer/prompts'
import type { S3Config } from '@repo/priv-helper/library/entites/settings/s3-config.js'

export const s3ConfigInput = async (
  s3Config: S3Config | null
): Promise<{
  secrets: {
    accessKeyId: string
    secretAccessKey: string
  }
  s3Config: S3Config
}> => {
  const bucketName = await input({
    default: s3Config?.bucketName || '',
    message: 'Enter the S3 bucket name:',
    required: true,
  })

  const endpoint = await input({
    default: s3Config?.endpoint || '',
    message: 'Enter the S3 endpoint:',
    required: true,
  })

  const prefix = await input({
    default: s3Config?.prefix || '',
    message: 'Enter the S3 prefix (optional):',
  })

  const accessKeyId = await input({
    message: 'Enter the S3 access key ID:',
    required: true,
  })

  const secretAccessKey = await password({
    mask: '*',
    message: 'Enter the S3 secret access key:',
  })

  return {
    s3Config: {
      bucketName,
      endpoint,
      prefix: prefix || undefined,
    },
    secrets: {
      accessKeyId,
      secretAccessKey,
    },
  }
}
