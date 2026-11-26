export interface Bounds {
  left: number
  top: number
  width: number
  height: number
}

export type Position = { x: number; y: number }
export type MoveDirection = 'up' | 'down' | 'left' | 'right' | 'none'

export interface AutoScrollState {
  x: number
  y: number
  position: 'top' | 'bottom' | 'left' | 'right'
  scrollSpeedFactor: number
}

export interface UseScrollableCanvasOptions {
  initialTransform?: TransformState
  minZoom?: number
  maxZoom?: number
  zoomSpeed?: number
  zoomLevel?: number
  scrollSpeed?: number
  transform?: TransformState
  onTransform?: (transform: TransformState) => void
  onResizeCanvas?: (bounds: Bounds) => void
  enableAutoScrolling?: boolean
  // zoom independent size of the canvas stage (in screen pixels)
  stageWidth?: number
  stageHeight?: number
  // Extra breathing room (in screen pixels, zoom-independent) kept visible
  // around the stage when scrolled all the way to an edge
  scrollPadding?: number

  customWheelHandler?: (event: WheelEvent) => boolean
}

export type TransformState = {
  x: number
  y: number
  zoom: number
}

export interface ScrollableCanvasMethods {
  getTransform: () => TransformState
  setTransform: (transform: TransformState) => void
  moveBy: (deltaX: number, deltaY: number) => void
  navigateTo: (
    x: number,
    y: number,
    alignment?: 'center' | 'top-left' | 'top' | 'left',
    padding?: number
  ) => void
  navigateToCenter: (padding?: number) => void
  navigateToElement: (
    element: HTMLElement,
    alignment?: 'center' | 'top-left',
    padding?: number
  ) => void
  fitToView: (padding?: number) => void
  zoom: (
    zoom: number,
    options?: { centerX?: number; centerY?: number; instant?: boolean }
  ) => void
}

export interface ScrollableCanvasResult extends ScrollableCanvasMethods {
  viewportRef: React.RefObject<HTMLElement | null>
  contentRef: React.RefObject<HTMLElement | null>
}
