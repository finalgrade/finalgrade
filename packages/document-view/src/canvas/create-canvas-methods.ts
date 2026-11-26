import { clamp } from './helper.js'
import type { ScrollableCanvasMethods, TransformState } from './types.js'

/**
 * Creates the methods object for the scrollable canvas
 * This is extracted to avoid recreating functions on each render
 */
export const createScrollableCanvasMethods = ({
  contentRef,
  transformRef,
  viewportRef,
  minZoom,
  maxZoom,
  stageWidth,
  stageHeight,
  scrollPadding,
  onTransform,
}: {
  transformRef: React.RefObject<{ x: number; y: number; zoom: number }>
  viewportRef: React.RefObject<HTMLElement | null>
  contentRef: React.RefObject<HTMLElement | null>
  minZoom: number
  maxZoom: number
  stageWidth?: number
  stageHeight?: number
  scrollPadding: number
  onTransform?: (transform: { x: number; y: number; zoom: number }) => void
}): ScrollableCanvasMethods => {
  /**
   * Computes the scroll bounds for the given zoom level. The stage is
   * rendered at that zoom (CSS scale), so its on-screen size - and the
   * bounds derived from it - must scale with it. The viewport is measured
   * directly, since its real DOM size stays zoom-independent.
   */
  const getScrollBounds = (zoomLevel: number) => {
    const viewportRect = viewportRef.current?.getBoundingClientRect()

    const minScrollX =
      stageWidth === undefined
        ? -Number.POSITIVE_INFINITY
        : -stageWidth * zoomLevel + scrollPadding
    const maxScrollX = viewportRect
      ? viewportRect.width - scrollPadding
      : Number.POSITIVE_INFINITY
    const minScrollY =
      stageHeight === undefined
        ? -Number.POSITIVE_INFINITY
        : -stageHeight * zoomLevel + scrollPadding
    const maxScrollY = viewportRect
      ? viewportRect.height - scrollPadding
      : Number.POSITIVE_INFINITY

    return { maxScrollX, maxScrollY, minScrollX, minScrollY }
  }
  /**
   * Returns the current transform state of the canvas
   * @returns The current x, y, and zoom values
   * @example
   * const { x, y, zoom } = getTransform();
   */
  const getTransform = () => {
    return transformRef.current
  }

  /**
   * Sets the absolute position and zoom of the canvas
   * @param x - X coordinate in pixels
   * @param y - Y coordinate in pixels
   * @param zoom - Zoom level (1.0 = 100%)
   * @example
   * // Position canvas at (100, 50) with 150% zoom
   * setTransform(100, 50, 1.5);
   */
  const setTransform = (state: TransformState) => {
    // Apply scroll boundaries (zoom-aware, see getScrollBounds)
    const { minScrollX, maxScrollX, minScrollY, maxScrollY } = getScrollBounds(
      state.zoom
    )
    const constrainedX = Math.round(clamp(state.x, minScrollX, maxScrollX))
    const constrainedY = Math.round(clamp(state.y, minScrollY, maxScrollY))

    transformRef.current = {
      x: constrainedX,
      y: constrainedY,
      zoom: state.zoom,
    }

    if (contentRef.current) {
      contentRef.current.style.transform = `translate(${constrainedX}px,${constrainedY}px) scale(${state.zoom})`
    }

    onTransform?.({ x: constrainedX, y: constrainedY, zoom: state.zoom })
  }

  /**
   * Moves the canvas by the specified delta values (relative movement)
   * @param deltaX - Change in X position in pixels
   * @param deltaY - Change in Y position in pixels
   * @example
   * // Move canvas 10px right and 20px down
   * moveBy(10, 20);
   *
   * // Move canvas 15px left (negative value moves left)
   * moveBy(-15, 0);
   */
  const moveBy = (deltaX: number, deltaY: number) => {
    const { x, y, zoom } = transformRef.current
    setTransform({ x: x + deltaX, y: y + deltaY, zoom })
  }

  /**
   * Navigates to a specific point in the canvas, with options for position alignment
   * @param x - Target X coordinate in canvas units
   * @param y - Target Y coordinate in canvas units
   * @param alignment - How to position the point
   * @param padding - Optional padding in pixels
   * @example
   * // Navigate to position (500, 300) with the point at top-left
   * navigateTo(500, 300);
   *
   * // Navigate to position (500, 300) with the point centered
   * navigateTo(500, 300, 'center');
   *
   * // Navigate to position (500, 300) centered with 20px padding
   * navigateTo(500, 300, 'center', 20);
   */
  const navigateTo = (
    x: number,
    y: number,
    alignment: 'center' | 'top-left' | 'top' | 'left' = 'top-left',
    padding = 0
  ) => {
    if (!viewportRef.current) {
      return
    }

    const { zoom } = transformRef.current
    const viewportRect = viewportRef.current.getBoundingClientRect()

    // Cache container dimensions to reduce reflow
    const containerWidth = viewportRect.width
    const containerHeight = viewportRect.height

    // Default is top-left positioning (original scrollToPosition behavior)
    let targetX = -x * zoom
    let targetY = -y * zoom

    if (alignment === 'center') {
      // Center positioning
      targetX = -x * zoom + containerWidth / 2
      targetY = -y * zoom + containerHeight / 2
    } else if (alignment === 'top') {
      // Align top only, center horizontally
      targetX = -x * zoom + containerWidth / 2
    } else if (alignment === 'left') {
      // Align left only, center vertically
      targetY = -y * zoom + containerHeight / 2
    }

    // Apply padding if provided
    if (padding > 0) {
      if (alignment === 'top-left' || alignment === 'left') {
        targetX -= padding
      }
      if (alignment === 'top-left' || alignment === 'top') {
        targetY -= padding
      }
      if (alignment === 'center') {
        targetX -= padding
        targetY -= padding
      }
    }

    setTransform({ x: targetX, y: targetY, zoom })
  }

  /**
   * Navigates to show the entire canvas centered in the viewport
   * @param padding - Optional padding around the canvas in pixels
   * @example
   * // Center the entire canvas with no padding
   * navigateToCenter();
   *
   * // Center the entire canvas with 20px padding
   * navigateToCenter(20);
   */
  const navigateToCenter = (padding = 0) => {
    if (!viewportRef.current || !contentRef.current) {
      return
    }

    // Cache container and stage dimensions to reduce reflow
    const viewportRect = viewportRef.current.getBoundingClientRect()
    const contentRect = contentRef.current.getBoundingClientRect()
    const currentZoom = transformRef.current.zoom

    // Calculate center position with optional padding
    const centerX =
      (viewportRect.width - contentRect.width * currentZoom) / 2 + padding
    const centerY =
      (viewportRect.height - contentRect.height * currentZoom) / 2 + padding

    // Apply transform
    setTransform({ x: centerX, y: centerY, zoom: currentZoom })
  }

  /**
   * Navigates to show a specific element, with options for positioning
   * @param element - DOM element to navigate to
   * @param alignment - How to position the element
   * @param padding - Optional padding around the element in pixels
   * @example
   * // Navigate to center an element with 20px padding
   * const taskElement = document.getElementById('task-123');
   * navigateToElement(taskElement, 'center', 20);
   *
   * // Navigate to show element at top-left
   * navigateToElement(taskElement, 'top-left');
   */
  const navigateToElement = (
    element: HTMLElement,
    alignment: 'center' | 'top-left' = 'center',
    padding = 0
  ) => {
    if (!viewportRef.current || !contentRef.current || !element) {
      return
    }

    // Cache dimensions to reduce reflow
    const elementRect = element.getBoundingClientRect()
    const viewportRect = viewportRef.current.getBoundingClientRect()
    const contentRect = contentRef.current.getBoundingClientRect()
    const { zoom } = transformRef.current

    // Get element's position relative to stage
    const relX = (elementRect.left - contentRect.left) / zoom
    const relY = (elementRect.top - contentRect.top) / zoom

    if (alignment === 'center') {
      // Center the element (original centerElement behavior)
      // Calculate element center
      const elementCenterX = relX + elementRect.width / (2 * zoom)
      const elementCenterY = relY + elementRect.height / (2 * zoom)

      // Calculate position to center the element in the container
      const newX = -(elementCenterX * zoom - viewportRect.width / 2)
      const newY = -(elementCenterY * zoom - viewportRect.height / 2)

      // Apply transform with padding
      setTransform({ x: newX - padding, y: newY - padding, zoom })
    } else {
      // top-left positioning (original scrollToElement behavior)
      setTransform({
        x: -relX * zoom - padding,
        y: -relY * zoom - padding,
        zoom,
      })
    }
  }

  /**
   * Adjusts zoom and position to fit content in the viewport
   * @param padding - Optional padding around the content in pixels
   * @example
   * // Fit all content to view with 50px padding
   * fitToView(50);
   */
  const fitToView = (padding = 0) => {
    if (!viewportRef.current || !contentRef.current) {
      return
    }

    // Cache dimensions to reduce reflow
    const viewportRect = viewportRef.current.getBoundingClientRect()
    const contentRect = contentRef.current.getBoundingClientRect()
    const currentZoom = transformRef.current.zoom

    // Calculate zoom level to fit the entire stage in the container
    const containerWidth = viewportRect.width - padding * 2
    const containerHeight = viewportRect.height - padding * 2

    // Get the raw stage size (without current zoom applied)
    const rawStageWidth = contentRect.width / currentZoom
    const rawStageHeight = contentRect.height / currentZoom

    // Calculate zoom to fit either width or height, whichever is smaller
    const zoomX = containerWidth / rawStageWidth
    const zoomY = containerHeight / rawStageHeight
    const newZoom = clamp(Math.min(zoomX, zoomY), minZoom, maxZoom)

    // Center the stage
    const centerX = (containerWidth - rawStageWidth * newZoom) / 2 + padding
    const centerY = (containerHeight - rawStageHeight * newZoom) / 2 + padding

    // Apply transform
    setTransform({ x: centerX, y: centerY, zoom: newZoom })
  }

  /**
   * Adjusts the zoom level, with options for the zoom center point
   * @param zoom - Target zoom level (1.0 = 100%)
   * @param options - Optional zoom parameters
   * @example
   * // Zoom to 150% around the current viewport center
   * zoom(1.5);
   *
   * // Zoom to 200% centered on position (500, 300)
   * zoom(2.0, { centerX: 500, centerY: 300 });
   */
  const zoom = (
    zoomLevel: number,
    options?: { centerX?: number; centerY?: number; instant?: boolean }
  ) => {
    if (!viewportRef.current) {
      return
    }

    const newZoom = clamp(zoomLevel, minZoom, maxZoom)
    const { x, y, zoom: currentZoom } = transformRef.current

    // Cache container dimensions to reduce reflow
    const viewportRect = viewportRef.current.getBoundingClientRect()

    // If center coordinates are provided, zoom to that point
    if (options?.centerX !== undefined && options?.centerY !== undefined) {
      // Convert to client coordinates
      const clientX = options.centerX * currentZoom + x
      const clientY = options.centerY * currentZoom + y

      // Calculate new position
      const newX = clientX - (clientX - x) * (newZoom / currentZoom)
      const newY = clientY - (clientY - y) * (newZoom / currentZoom)

      setTransform({ x: newX, y: newY, zoom: newZoom })
      return
    }

    // Otherwise zoom to current center of the viewport
    const viewportCenterX = viewportRect.width / 2
    const viewportCenterY = viewportRect.height / 2

    // Calculate new position to keep the current center point
    const newX =
      viewportCenterX - (viewportCenterX - x) * (newZoom / currentZoom)
    const newY =
      viewportCenterY - (viewportCenterY - y) * (newZoom / currentZoom)

    setTransform({ x: newX, y: newY, zoom: newZoom })
  }

  return {
    fitToView,
    getTransform,
    moveBy,
    navigateTo,
    navigateToCenter,
    navigateToElement,
    setTransform,
    zoom,
  }
}
