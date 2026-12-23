import { useSelector } from '@tanstack/react-store'
import { produce } from 'immer'
import { type FC, type ReactNode, useRef } from 'react'
import { chunk } from 'remeda'
import { Canvas } from '../canvas/index.js'
import { calculateStageDimensions } from '../helper.js'
import { canvasStore } from '../store.js'
import { useResizeObserver } from '../use-resize-observer.js'
import { DocumentViewContext, useDocumentViewContext } from './context.js'
import type { DocumentViewProps } from './types.js'

export { useCanvasMethods } from '../canvas/context.js'

export const DOCUMENT_VIEW_MAX_ZOOM = 2
export const DOCUMENT_VIEW_MIN_ZOOM = 0.1

const gap = 40

const RootInner: FC<{
  children?: ReactNode
}> = ({ children }) => {
  const { pages, pagesPerRow, initialTransform } =
    useDocumentViewContext().props

  const scrollPadding = 40

  const pageSizes = useSelector(canvasStore, (state) => state.pages)

  const stageSize = calculateStageDimensions({
    gap,
    pages: pages.map((page) => {
      return (
        pageSizes.find((size) => size.id === page.id) ?? {
          heightPx: 0,
          widthPx: 0,
        }
      )
    }),
    pagesPerRow,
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

const Page: FC<{
  children: ReactNode
  id: string
}> = ({ children, id }) => {
  const ref = useRef<HTMLElement>(null)

  useResizeObserver({
    onResize: (entry) => {
      const { width, height } = entry
      canvasStore.setState((state) => {
        return produce(state, (draft) => {
          const pageIndex = draft.pages.findIndex((p) => p.id === id)

          if (pageIndex !== -1) {
            draft.pages[pageIndex].widthPx = width
            draft.pages[pageIndex].heightPx = height
          } else {
            draft.pages.push({
              heightPx: height,
              id,
              widthPx: width,
            })
          }

          return draft
        })
      })
    },
    ref,
  })

  return (
    <div
      ref={ref as React.RefObject<HTMLDivElement>}
      className="pointer-events-none w-max shrink-0 grow-0 overflow-hidden rounded-lg bg-white shadow-md"
    >
      {children}
    </div>
  )
}

const Content = () => {
  const { pages, pagesPerRow } = useDocumentViewContext().props

  return (
    <Canvas.Stage
      style={{
        alignItems: 'flex-start',
        display: 'flex',
        flexDirection: 'column',
        gap: `${gap}px`,
      }}
    >
      {chunk(pages, pagesPerRow).map((row) => {
        return (
          <div
            key={row[0].id}
            style={{
              alignItems: 'flex-start',
              display: 'flex',
              flexShrink: 0,
              gap: `${gap}px`,
            }}
          >
            {row.map((page) => (
              <Page key={page.id} id={page.id}>
                {page.component}
              </Page>
            ))}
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
