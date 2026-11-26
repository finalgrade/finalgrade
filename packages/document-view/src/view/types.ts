import type { ReactNode } from 'react'
import type { TransformState } from '../canvas/types.js'

export interface DocumentViewProps {
  pages: Array<{
    id: string
    component: ReactNode
  }>
  pageSizeMm?: { widthMm: number; heightMm: number }
  // Only needed for controlled use-cases (e.g. restoring a persisted
  // transform). Prefer the imperative `ref` (see `ScrollableCanvasMethods`)
  // for anything that changes continuously (panning/zooming), so consumers
  // don't have to re-render on every frame just to read these values back.
  initialTransform?: TransformState
  transform?: TransformState
  pagesPerRow: number
  leftSidebarWidth: number
}
