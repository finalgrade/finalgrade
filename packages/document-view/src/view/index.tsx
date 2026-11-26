import type { FC, ReactNode } from 'react'
import { Canvas } from '../canvas/index.js'
import {
  calculateGridWidthAndHeight,
  calculatePageStagePosition,
} from '../helper.js'
import { useMmToPx } from '../use-mm-to-px.js'
import { DocumentViewContext, useDocumentViewContext } from './context.js'
import type { DocumentViewProps } from './types.js'

export { useCanvasMethods } from '../canvas/context.js'

export const DOCUMENT_VIEW_MAX_ZOOM = 2
export const DOCUMENT_VIEW_MIN_ZOOM = 0.1

const gap = 40

const RootInner: FC<{
  children?: ReactNode
}> = ({ children }) => {
  const { pages, pagesPerRow, initialTransform, pageSizeMm } =
    useDocumentViewContext().props

  const scrollPadding = 40

  const mmToPx = useMmToPx()
  const pageWidthPx = mmToPx(pageSizeMm?.widthMm || 0)
  const pageHeightPx = mmToPx(pageSizeMm?.heightMm || 0)

  const stageSize = calculateGridWidthAndHeight({
    gap,
    pageCount: pages.length,
    pageHeightPx,
    pagesPerRow,
    pageWidthPx,
  })

  return (
    <Canvas.Root
      className="size-full border border-gray-300 bg-gray-200"
      stageWidth={stageSize.width}
      stageHeight={stageSize.height}
      scrollPadding={scrollPadding}
      minZoom={DOCUMENT_VIEW_MIN_ZOOM}
      maxZoom={DOCUMENT_VIEW_MAX_ZOOM}
      initialTransform={initialTransform}
    >
      {children}
    </Canvas.Root>
  )
}

const Root: FC<DocumentViewProps & { children: ReactNode }> = ({
  children,
  ...props
}) => {
  return (
    <DocumentViewContext value={{ props }}>
      <RootInner>{children}</RootInner>
    </DocumentViewContext>
  )
}

const Content = () => {
  const { pages, pagesPerRow, pageSizeMm } = useDocumentViewContext().props

  const mmToPx = useMmToPx()
  const pageWidthPx = mmToPx(pageSizeMm?.widthMm || 0)
  const pageHeightPx = mmToPx(pageSizeMm?.heightMm || 0)

  return (
    <Canvas.Stage>
      {pages.map((page, index) => {
        const pagePosition = calculatePageStagePosition({
          gap,
          index,
          pageHeightPx,
          pagesPerRow,
          pageWidthPx,
        })

        return (
          <div
            key={page.id}
            className="pointer-events-none overflow-hidden rounded-lg bg-white shadow-md"
            style={{
              height: `${pageSizeMm?.heightMm ?? 0}mm`,
              position: 'absolute',
              transform: `translate(${pagePosition.x}px, ${pagePosition.y}px)`,
              width: `${pageSizeMm?.widthMm ?? 0}mm`,
            }}
          >
            {page.component}
          </div>
        )
      })}
    </Canvas.Stage>
  )
}

export const DocumentView = {
  Content,
  Root,
}
