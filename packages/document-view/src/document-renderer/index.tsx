import type { DocumentDataOfAnyVersion } from '@repo/api/library/entites/document-data/output/types.js'
import { useDebouncedCallback } from '@tanstack/react-pacer'
import React, {
  type FC,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react'
import { renderDocumentTemplateReactComponent } from './render-template.js'
import type { RendererMessage } from './types.js'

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
            window.addEventListener('message', (event) => {
              const { type, value, renderChannel: incomingRenderChannel } = event.data || {};
              
              if (incomingRenderChannel === '${renderChannel}' && event.source !== window.parent) {
                return
              }

              if (type === 'html') {
                document.body.innerHTML = \`<div class="page">\${value}</div>\`
              }
              else if (type === 'css') {
                const styleEl = document.querySelector('style[data-injected-css]')
                if (styleEl) {
                  styleEl.textContent = value
                }
              }
            })
          </script>
        </head>
        <body></body>
      </html>
    `
    if (iframeRef.current.srcdoc !== fullHtml) {
      iframeRef.current.srcdoc = fullHtml
    }
  }, [documentCss, renderChannel])

  const debouncedRender = useDebouncedCallback(
    async (data: DocumentDataOfAnyVersion) => {
      if (!data) {
        return
      }
      const content = await renderDocumentTemplateReactComponent(pageHtml, data)

      iframeRef.current?.contentWindow?.postMessage(
        { renderChannel, type: 'html', value: content } as RendererMessage,
        '*'
      )
    },
    { leading: true, trailing: true, wait: 100 }
  )

  const debouncedCssInjector = useDebouncedCallback(
    async (css: string) => {
      const iframe = iframeRef.current
      if (!iframe) {
        return
      }

      iframeRef.current?.contentWindow?.postMessage(
        { renderChannel, type: 'css', value: css } as RendererMessage,
        '*'
      )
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
      style={{ border: 'none', height: '100%', width: '100%' }}
      loading="lazy"
    />
  )
}
