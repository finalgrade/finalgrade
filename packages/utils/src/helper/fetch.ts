import { merge } from 'lodash-es'

const readLimitedResponse = async (
  response: Response,
  maxSizeBytes: number
): Promise<string> => {
  if (!response.ok) {
    throw new Error(
      `Release manifest request failed with status ${response.status}`
    )
  }

  const contentLength = response.headers.get('content-length')

  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength)) {
      throw new Error('Release manifest response has an invalid Content-Length')
    }

    const declaredSize = Number(contentLength)

    if (!Number.isSafeInteger(declaredSize) || declaredSize > maxSizeBytes) {
      throw new Error('Release manifest response exceeds the maximum size')
    }
  }

  if (!response.body) {
    throw new Error('Release manifest response has no body')
  }

  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let totalSize = 0

  try {
    while (true) {
      const { done, value } = await reader.read()

      if (done) {
        break
      }

      totalSize += value.byteLength

      if (totalSize > maxSizeBytes) {
        throw new Error('Release manifest response exceeds the maximum size')
      }

      chunks.push(value)
    }
  } catch (error) {
    await reader.cancel().catch(() => undefined)
    throw error
  } finally {
    reader.releaseLock()
  }

  return new TextDecoder('utf-8', { fatal: true }).decode(
    Buffer.concat(chunks, totalSize)
  )
}

export interface HttpGetOptions {
  timeoutMs: number
  maxSizeBytes: number
}

export const httpGet = async (
  url: string,
  options?: Partial<HttpGetOptions>
): Promise<string> => {
  const opts: HttpGetOptions = merge(
    {
      maxSizeBytes: 10 * 1024 * 1024, // 10 MB
      timeoutMs: 10_000,
    } satisfies HttpGetOptions,
    options
  )

  const response = await fetch(url, {
    signal: AbortSignal.timeout(opts.timeoutMs),
  })

  if (!response.ok) {
    throw new Error(
      `HTTP GET request to ${url} failed with status ${response.status}`
    )
  }

  return readLimitedResponse(response, opts.maxSizeBytes)
}
