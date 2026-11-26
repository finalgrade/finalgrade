import { createReadStream, type ReadStream } from 'node:fs'
import { Hono } from 'hono'
import type { Library } from '#api/library/services/index.js'
import { GetFileInputSchema } from '#api/library/services/uploads/dto/input.js'
// biome-ignore lint/correctness/noUnusedImports: prevents typescript error
import type * as _HonoContext from '../../../../../node_modules/hono/dist/types/context.js'
import type { HonoContext } from '../types.js'
import { getHttpRequestLib } from '../with-http-request.js'

// from hono serve static middleware
const createStreamBody = (stream: ReadStream) => {
  const body = new ReadableStream({
    cancel() {
      stream.destroy()
    },
    start(controller) {
      stream.on('data', (chunk) => {
        controller.enqueue(chunk)
      })
      stream.on('error', (err) => {
        controller.error(err)
      })
      stream.on('end', () => {
        controller.close()
      })
    },
  })

  return body
}

export const createUploadRouter = ({ baseLib }: { baseLib: Library }) => {
  return new Hono<HonoContext>().get('/:id', async (c) => {
    const serverRateLimit = c.get('serverRateLimit')
    await serverRateLimit.checkRateLimitCost(c, 'MEDIUM')

    const requestLib = await getHttpRequestLib(c, baseLib)

    const input = GetFileInputSchema.parse({
      id: c.req.param('id'),
      imageSize: c.req.query('size'),
    })

    const result = await requestLib.uploadService.getFileById(input)

    if (!result) {
      return c.json({ error: 'File not found' }, 404)
    }

    c.header('Content-Type', result.mimeType)
    c.header('Content-Disposition', `inline; filename="${result.name}"`)
    c.header('Content-Length', result.sizeBytes.toString())

    // Set cache headers for long-term caching (1 year)
    c.header('Cache-Control', 'public, max-age=31536000, immutable')
    c.header('Expires', new Date(Date.now() + 31536000000).toUTCString())

    const fileStream = createReadStream(result.fullFilePath)

    return c.body(createStreamBody(fileStream), 206)
  })
}
