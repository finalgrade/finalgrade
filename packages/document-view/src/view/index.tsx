import { type FC, type ReactNode, useRef, useState } from 'react'
import { Canvas } from '../canvas/index.js'
import { useResizeObserver } from '../use-resize-observer.js'
import { DocumentViewContext, useDocumentViewContext } from './context.js'
import type { DocumentViewProps } from './types.js'

export { useCanvasMethods } from '../canvas/context.js'

export const DOCUMENT_VIEW_MAX_ZOOM = 2
export const DOCUMENT_VIEW_MIN_ZOOM = 0.1

const gap = 40

const Root: FC<DocumentViewProps & { children: ReactNode }> = ({
  children,
  document,
  initialTransform,
}) => {
  const [documentSize, setDocumentSize] = useState({ height: 0, width: 0 })
  const hasSize = documentSize.width > 0 || documentSize.height > 0

  return (
    <DocumentViewContext value={{ document, setDocumentSize }}>
      <Canvas.Root
        className="size-full border border-gray-300 bg-gray-200"
        stageWidth={hasSize ? Math.round(documentSize.width + gap) : 0}
        stageHeight={hasSize ? Math.round(documentSize.height + gap) : 0}
        scrollPadding={40}
        minZoom={DOCUMENT_VIEW_MIN_ZOOM}
        maxZoom={DOCUMENT_VIEW_MAX_ZOOM}
        initialTransform={initialTransform}
      >
        {children}
      </Canvas.Root>
    </DocumentViewContext>
  )
}

const Content = () => {
  const { document, setDocumentSize } = useDocumentViewContext()
  const ref = useRef<HTMLDivElement>(null)

  useResizeObserver({
    onResize: ({ width, height }) => {
      setDocumentSize({ height, width })
    },
    ref,
  })

  return (
    <Canvas.Stage
      style={{
        alignItems: 'flex-start',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div ref={ref} className="pointer-events-none w-max shrink-0 grow-0">
        {document}
      </div>
    </Canvas.Stage>
  )
}

export const DocumentView = {
  Content,
  Root,
}
