import { createHmacSignature, secureCompareStrings } from '@repo/utils/node'
import {
  type HeartBeatData,
  type HeartBeatOutput,
  HeartBeatOutputSchema,
} from '../dto/heartbeat.js'

export const signHeartBeatData = (
  data: HeartBeatData,
  secret: string
): HeartBeatOutput => {
  const dataString = JSON.stringify(data)
  const signature = createHmacSignature(dataString, secret)

  return HeartBeatOutputSchema.decode({
    data,
    signature: {
      algorithm: 'hmac-sha256',
      value: signature,
    },
  })
}

export const getVerifiedHeartBeatData = (
  heartBeat: HeartBeatOutput,
  secret: string
): HeartBeatData => {
  const parsedData = HeartBeatOutputSchema.parse(heartBeat)

  const dataString = JSON.stringify(parsedData.data)
  const expectedSignature = createHmacSignature(dataString, secret)

  if (!secureCompareStrings(parsedData.signature.value, expectedSignature)) {
    throw new Error('Invalid signature')
  }

  return parsedData.data
}
