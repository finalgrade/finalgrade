import { bodyLimit } from 'hono/body-limit'
import { APP_CONTRACT } from '#api/constants/app-contract.js'

export const createBodySizeLimitMiddleware = () =>
  bodyLimit({
    maxSize: APP_CONTRACT.maxRequestBodyBytes,
    onError: (c) =>
      c.json(
        {
          error: 'PAYLOAD_TOO_LARGE',
          message: `Request body exceeds the maximum size of ${APP_CONTRACT.maxRequestBodyBytes / 1024 / 1024} MB`,
        },
        413
      ),
  })
