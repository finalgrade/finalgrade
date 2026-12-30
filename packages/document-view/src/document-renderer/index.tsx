import React, { type FC, useEffect, useMemo, useRef, useState } from 'react'
import { DOCUMENT_PREVIEW_STYLES } from '../document-preview-styles.js'
import type { IframeMessage, RendererMessage } from './types.js'

export interface DocumentRendererProps {
  documentCss: string
  html: string
  fontCss: string
  pagesPerRow: number
}

export const DocumentRenderer: FC<DocumentRendererProps> = ({
  documentCss,
  html,
  fontCss,
  pagesPerRow,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const renderChannel = useMemo(() => {
    return crypto.randomUUID()
  }, [])
  const readyRef = useRef(false)
  const htmlRef = useRef(html)
  const cssRef = useRef(fontCss)
  const pagesPerRowRef = useRef(pagesPerRow)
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

        iframeRef.current?.contentWindow?.postMessage(
          {
            renderChannel,
            type: 'pagesPerRow',
            value: pagesPerRowRef.current,
          } satisfies RendererMessage,
          '*'
        )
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
      <html lang="de">
        <head>
          <style>
            ${documentCss}
            ${DOCUMENT_PREVIEW_STYLES}
            body {
              margin: 0;
              padding: 0;
              overflow: hidden;
            }
          </style>
          <style data-injected-css></style>
          <script type="module">
            const doc = document.getElementById('document')
            const renderChannel = '${renderChannel}'
           
            const handleReportSizeChange = () => {
              const { width, height } = doc.getBoundingClientRect()
              window.parent.postMessage({ type: 'size', renderChannel, width, height }, '*')
            }
           
            new ResizeObserver(handleReportSizeChange).observe(doc, { box: 'border-box' })
           
            window.addEventListener('message', (event) => {
              const { type, value, renderChannel: incomingRenderChannel } = event.data || {};
              
              if (incomingRenderChannel !== renderChannel || event.source !== window.parent) {
                return
              }

              if (type === 'html') {
                doc.innerHTML = value
              }
              else if (type === 'css') {
                const styleEl = document.querySelector('style[data-injected-css]')
                if (styleEl) {
                  styleEl.textContent = value
                }
              }
              else if (type === 'pagesPerRow') {
                doc.style.setProperty('--document-pages-per-row', String(value))
              }
            })
            window.parent.postMessage({ type: 'ready', renderChannel }, '*')
          </script>
        </head>
        <body><div id="document"></div></body>
      </html>
    `

    if (iframeRef.current.srcdoc !== fullHtml) {
      readyRef.current = false
      iframeRef.current.srcdoc = fullHtml
    }
  }, [documentCss, renderChannel])

  useEffect(() => {
    htmlRef.current = html
    if (readyRef.current) {
      iframeRef.current?.contentWindow?.postMessage(
        { renderChannel, type: 'html', value: html } satisfies RendererMessage,
        '*'
      )
    }
  }, [html, renderChannel])

  useEffect(() => {
    cssRef.current = fontCss
    if (readyRef.current) {
      iframeRef.current?.contentWindow?.postMessage(
        {
          renderChannel,
          type: 'css',
          value: fontCss,
        } satisfies RendererMessage,
        '*'
      )
    }
  }, [fontCss, renderChannel])

  useEffect(() => {
    pagesPerRowRef.current = pagesPerRow
    if (readyRef.current) {
      iframeRef.current?.contentWindow?.postMessage(
        {
          renderChannel,
          type: 'pagesPerRow',
          value: pagesPerRow,
        } satisfies RendererMessage,
        '*'
      )
    }
  }, [pagesPerRow, renderChannel])

  return (
    <iframe
      ref={iframeRef}
      title="IframeRenderer"
      sandbox="allow-scripts"
      className="overflow-hidden select-none"
      style={{
        border: 'none',
        display: 'block',
        height: size.height,
        width: size.width,
      }}
    />
  )
}
