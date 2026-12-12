import type { DocumentDataOfAnyVersion } from '@repo/api/library/entites/document-data/output/types.js'
import { useDebouncedCallback } from '@tanstack/react-pacer'
import React, {
  type FC,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import { renderDocumentTemplateReactComponent } from './render-template.js'
import type { IframeMessage, RendererMessage } from './types.js'

export interface DocumentRendererRef {
  postData: (data: DocumentDataOfAnyVersion) => void
  postCss: (css: string) => void
}

export interface DocumentRendererProps {
  documentCss: string
  pageHtml: string
  ref: React.Ref<DocumentRendererRef>
}

export const DocumentRenderer: FC<DocumentRendererProps> = ({
  documentCss,
  pageHtml,
  ref,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const renderChannel = useMemo(() => {
    return crypto.randomUUID()
  }, [])
  const readyRef = useRef(false)
  const htmlRef = useRef<string | null>(null)
  const cssRef = useRef<string | null>(null)
  const [size, setSize] = useState({ height: 0, width: 0 })

  useEffect(() => {
    const handleIframeMessage = (event: MessageEvent<IframeMessage>) => {
      if (
        event.source !== iframeRef.current?.contentWindow ||
        event.data?.renderChannel !== renderChannel
      ) {
        return
      }

      if (event.data.type === 'ready') {
        readyRef.current = true

        if (htmlRef.current !== null) {
          iframeRef.current?.contentWindow?.postMessage(
            {
              renderChannel,
              type: 'html',
              value: htmlRef.current,
            } satisfies RendererMessage,
            '*'
          )
        }

        if (cssRef.current !== null) {
          iframeRef.current?.contentWindow?.postMessage(
            {
              renderChannel,
              type: 'css',
              value: cssRef.current,
            } satisfies RendererMessage,
            '*'
          )
        }
      } else if (event.data.type === 'size') {
        const width = Math.ceil(event.data.width)
        const height = Math.ceil(event.data.height)
        setSize((previous) => {
          return previous.width === width && previous.height === height
            ? previous
            : { height, width }
        })
      }
    }

    window.addEventListener('message', handleIframeMessage)
    return () => window.removeEventListener('message', handleIframeMessage)
  }, [renderChannel])

  useEffect(() => {
    if (!iframeRef.current) {
      return
    }

    const fullHtml = `
      <html>
        <head>
          <style>
            ${documentCss}
            body {
              margin: 0;
              padding: 0;
              overflow: hidden;
            }
          </style>
          <style data-injected-css></style>
          <script type="module">
            const page = document.getElementById('page')
            const renderChannel = '${renderChannel}'
           
            const handleReportSizeChange = () => {
              const { width, height } = page.getBoundingClientRect()
              window.parent.postMessage({ type: 'size', renderChannel, width, height }, '*')
            }
           
            new ResizeObserver(handleReportSizeChange).observe(page, { box: 'border-box' })
           
            window.addEventListener('message', (event) => {
              const { type, value, renderChannel: incomingRenderChannel } = event.data || {};
              
              if (incomingRenderChannel !== renderChannel || event.source !== window.parent) {
                return
              }

              if (type === 'html') {
                page.innerHTML = value
              }
              else if (type === 'css') {
                const styleEl = document.querySelector('style[data-injected-css]')
                if (styleEl) {
                  styleEl.textContent = value
                }
              }
            })
            window.parent.postMessage({ type: 'ready', renderChannel }, '*')
          </script>
        </head>
        <body><div id="page" style="display: flow-root; width: max-content"></div></body>
      </html>
    `
    if (iframeRef.current.srcdoc !== fullHtml) {
      readyRef.current = false
      iframeRef.current.srcdoc = fullHtml
    }
  }, [documentCss, renderChannel])

  const debouncedRender = useDebouncedCallback(
    async (data: DocumentDataOfAnyVersion) => {
      if (!data) {
        return
      }

      const content = await renderDocumentTemplateReactComponent(pageHtml, data)

      htmlRef.current = content

      if (readyRef.current) {
        iframeRef.current?.contentWindow?.postMessage(
          {
            renderChannel,
            type: 'html',
            value: content,
          } satisfies RendererMessage,
          '*'
        )
      }
    },
    { leading: true, trailing: true, wait: 100 }
  )

  const debouncedCssInjector = useDebouncedCallback(
    async (css: string) => {
      cssRef.current = css
      if (readyRef.current) {
        iframeRef.current?.contentWindow?.postMessage(
          { renderChannel, type: 'css', value: css } satisfies RendererMessage,
          '*'
        )
      }
    },
    { leading: true, trailing: true, wait: 100 }
  )

  useImperativeHandle(
    ref,
    () => ({
      postCss: (css) => {
        debouncedCssInjector(css || '')
      },
      postData: (data) => {
        debouncedRender(data)
      },
    }),
    [debouncedRender, debouncedCssInjector]
  )

  return (
    <iframe
      ref={iframeRef}
      title="IframeRenderer"
      sandbox="allow-scripts"
      className="overflow-hidden bg-white select-none"
      style={{
        border: 'none',
        display: 'block',
        height: size.height,
        width: size.width,
      }}
    />
  )
}
