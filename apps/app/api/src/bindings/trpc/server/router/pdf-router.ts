import { zValidator } from '@hono/zod-validator'
import { Hono } from 'hono'
import { GetDocumentPDFInputSchema } from '#api/library/services/document/dto/input/get-document-pdf.js'
import type { Library } from '#api/library/services/index.js'
// biome-ignore lint/correctness/noUnusedImports: prevents typescript error
import type * as _HonoContext from '../../../../../node_modules/hono/dist/types/context.js'
import type { HonoContext } from '../types.js'
import { getHttpRequestLib } from '../with-http-request.js'

export const createPdfRouter = ({ baseLib }: { baseLib: Library }) => {
  return new Hono<HonoContext>().post(
    '/print',
    zValidator('json', GetDocumentPDFInputSchema),
    async (c) => {
      const serverRateLimit = c.get('serverRateLimit')
      await serverRateLimit.checkRateLimitCost(c, 'HIGH')

      const requestLib = await getHttpRequestLib(c, baseLib)

      const input = c.req.valid('json')

      const pdfBuffer =
        await requestLib.documentService.getDocumentPDFsOfStudents(input)

      // 6. PDF inline anzeigen
      c.header('Content-Type', 'application/pdf')
      c.header('Content-Disposition', 'inline; filename=rechnung.pdf')

      // @ts-expect-error hono types are wrong
      return c.body(pdfBuffer)
    }
  )
}
