import type { DocumentDataOfAnyVersion } from '@repo/api/library/entites/document-data/output/types.js'
import ReactRenderWorker from './react-render-worker.js?worker&inline'

type RenderWorkerMessage =
  | {
      requestId: number
      ok: true
      html: string
    }
  | {
      requestId: number
      ok: false
      error: string
    }

type PendingRenderRequest = {
  resolve: (html: string) => void
  reject: (error: Error) => void
}

let renderWorker: InstanceType<typeof ReactRenderWorker> | null = null
let nextRequestId = 0
const pendingRequests = new Map<number, PendingRenderRequest>()

const getRenderWorker = () => {
  if (renderWorker) {
    return renderWorker
  }

  const worker = new ReactRenderWorker()

  worker.addEventListener(
    'message',
    (event: MessageEvent<RenderWorkerMessage>) => {
      const pendingRequest = pendingRequests.get(event.data.requestId)

      if (!pendingRequest) {
        return
      }

      pendingRequests.delete(event.data.requestId)

      if (event.data.ok) {
        pendingRequest.resolve(event.data.html)
        return
      }

      pendingRequest.reject(new Error(event.data.error))
    }
  )

  worker.addEventListener('error', (event) => {
    const error =
      event.error instanceof Error
        ? event.error
        : new Error(event.message || 'Failed to render template in worker.')

    pendingRequests.forEach((pendingRequest) => {
      pendingRequest.reject(error)
    })
    pendingRequests.clear()
    renderWorker = null
  })

  renderWorker = worker
  return worker
}

export const renderDocumentTemplateReactComponent = (
  componentCodeString: string,
  props: DocumentDataOfAnyVersion
): Promise<string> => {
  const worker = getRenderWorker()
  const requestId = ++nextRequestId

  return new Promise<string>((resolve, reject) => {
    pendingRequests.set(requestId, {
      reject,
      resolve,
    })

    worker.postMessage({ code: componentCodeString, props, requestId })
  })
}
