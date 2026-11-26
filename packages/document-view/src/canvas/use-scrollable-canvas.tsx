import { useCallback, useEffect, useMemo, useRef } from 'react'
import { createScrollableCanvasMethods } from './create-canvas-methods.js'
import {
  clamp,
  detectMoveDirection,
  getPositionOfEvent,
  mapToRange,
} from './helper.js'
import { IntervalRunner } from './interval-runner.js'
import type {
  AutoScrollState,
  MoveDirection,
  Position,
  ScrollableCanvasResult,
  TransformState,
  UseScrollableCanvasOptions,
} from './types.js'

// Auto-scrolling constants
const AUTO_SCROLL_INTERVAL_TIME = 16 // ~60fps
const AUTO_SCROLL_THRESHOLD = 30
const SCROLL_SPEED = 15

// Caps the per-event deltaY used for trackpad pinch-to-zoom (ctrl+wheel) so
// an occasional large spike (e.g. some browsers emit one when a gesture
// starts) can't cause the zoom to jump
const MAX_TRACKPAD_ZOOM_DELTA = 25

/**
 * Hook for creating an infinite scrollable and zoomable canvas
 */
export function useScrollableCanvas({
  initialTransform = { x: 0, y: 0, zoom: 1 },
  minZoom = 0.5,
  maxZoom = 2,
  zoomSpeed = 0.03,
  scrollSpeed = 1.5,
  transform,
  onTransform,
  onResizeCanvas,
  enableAutoScrolling = false,
  stageWidth,
  stageHeight,
  scrollPadding = 0,
  customWheelHandler,
}: UseScrollableCanvasOptions = {}): ScrollableCanvasResult {
  const viewportRef = useRef<HTMLElement>(null)
  const contentRef = useRef<HTMLElement>(null)
  const transformRef = useRef<TransformState>({
    x: initialTransform.x,
    y: initialTransform.y,
    zoom: initialTransform.zoom,
  })

  // Tracks the previous two-finger touch gesture (distance + midpoint)
  // to derive combined pan + pinch-zoom deltas between touchmove events
  const lastTouchGesture = useRef<{
    distance: number
    midX: number
    midY: number
  } | null>(null)

  // Auto-scrolling references
  const lastMousePos = useRef<{
    x: number
    y: number
    dir: MoveDirection
    wasMoved: boolean
  } | null>(null)
  const autoScrollStateRef = useRef<AutoScrollState>({
    position: 'bottom',
    scrollSpeedFactor: 1,
    x: 0,
    y: 0,
  })
  // Track if we're currently dragging (for auto-scroll outside container)
  const isDraggingRef = useRef<boolean>(false)

  // Create scrollable canvas methods with memoization to avoid recreating functions
  const methods = useMemo(
    () =>
      createScrollableCanvasMethods({
        contentRef,
        maxZoom,
        minZoom,
        onTransform,
        scrollPadding,
        stageHeight,
        stageWidth,
        transformRef,
        viewportRef,
      }),
    [minZoom, maxZoom, onTransform, stageWidth, stageHeight, scrollPadding]
  )

  // Extract methods to use within the hook
  const { setTransform, moveBy, zoom } = methods

  useEffect(() => {
    if (!transform) {
      return
    }

    const current = transformRef.current

    if (
      transform.x === current.x &&
      transform.y === current.y &&
      transform.zoom === current.zoom
    ) {
      return
    }

    // If only the zoom changed (e.g. a toolbar zoom button that keeps x/y
    // untouched), anchor the zoom to the viewport center instead of reusing
    // the stale x/y - those were only valid for the previous zoom level, so
    // reusing them as-is would make the canvas visibly jump
    if (transform.x === current.x && transform.y === current.y) {
      zoom(transform.zoom)
      return
    }

    setTransform(transform)
  }, [transform, setTransform, zoom])

  // Event handlers are wrapped in useCallback to prevent recreation on each render
  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      if (!enableAutoScrolling) {
        return
      }

      const pos = getPositionOfEvent(event)

      const wasMoved =
        lastMousePos.current?.wasMoved === true ||
        !lastMousePos.current ||
        pos.x !== lastMousePos.current.x ||
        pos.y !== lastMousePos.current.y

      const direction = lastMousePos.current
        ? detectMoveDirection(lastMousePos.current, pos)
        : 'none'

      lastMousePos.current = {
        dir: direction,
        wasMoved,
        x: Math.round(pos.x),
        y: Math.round(pos.y),
      }

      // Auto-scrolling handled within useEffect
    },
    [enableAutoScrolling]
  )

  const handleMouseDown = useCallback(
    (event: MouseEvent) => {
      if (!enableAutoScrolling) {
        return
      }

      // Start tracking dragging state for auto-scrolling
      if (event.button === 0) {
        // Primary mouse button
        isDraggingRef.current = true

        const pos = getPositionOfEvent(event)
        lastMousePos.current = {
          dir: 'none',
          wasMoved: false,
          x: pos.x,
          y: pos.y,
        }

        // Reset auto-scroll accumulation
        autoScrollStateRef.current.x = 0
        autoScrollStateRef.current.y = 0
      }
    },
    [enableAutoScrolling]
  )

  const handleMouseUp = useCallback(
    (event: MouseEvent) => {
      if (!enableAutoScrolling) {
        return
      }

      // Stop tracking dragging state
      if (event.button === 0) {
        // Primary mouse button
        isDraggingRef.current = false
      }
    },
    [enableAutoScrolling]
  )

  const handleZoom = useCallback(
    (event: WheelEvent) => {
      // First check if custom handler exists and call it
      if (customWheelHandler) {
        const result = customWheelHandler(event)
        // If the handler returns true, stop processing the event
        if (result === true) {
          return
        }
      }

      event.preventDefault()

      if (event.ctrlKey) {
        // Handle pinch zoom on trackpad
        const pos = getPositionOfEvent(event)
        const { x, y, zoom: currentZoom } = transformRef.current

        if (!viewportRef.current) {
          return
        }
        const rect = viewportRef.current.getBoundingClientRect()

        const clientX = pos.x - rect.left
        const clientY = pos.y - rect.top

        const clampedDeltaY = clamp(
          event.deltaY,
          -MAX_TRACKPAD_ZOOM_DELTA,
          MAX_TRACKPAD_ZOOM_DELTA
        )

        // Multiplicative (percentage-based) zoom keeps the perceived speed
        // consistent at any zoom level, matching the native touch pinch feel
        const zoomFactor = Math.exp(-clampedDeltaY * zoomSpeed)
        const newZoom = clamp(currentZoom * zoomFactor, minZoom, maxZoom)

        const deltaX = clientX - x
        const deltaY = clientY - y

        const newX = clientX - (deltaX * newZoom) / currentZoom
        const newY = clientY - (deltaY * newZoom) / currentZoom

        setTransform({ x: newX, y: newY, zoom: newZoom })
        return
      }

      // Scroll handling (panning)
      // Increase scroll speed in Firefox
      const wheelDeltaNormalizationFactor = event.deltaMode === 1 ? 20 : 1

      const canvasDelta = {
        x: -event.deltaX * scrollSpeed * wheelDeltaNormalizationFactor,
        y: -event.deltaY * scrollSpeed * wheelDeltaNormalizationFactor,
      }

      moveBy(canvasDelta.x, canvasDelta.y)
    },
    [
      setTransform,
      moveBy,
      minZoom,
      maxZoom,
      zoomSpeed,
      scrollSpeed,
      customWheelHandler,
    ]
  )

  const handleTouchPanZoom = useCallback(
    (event: TouchEvent) => {
      if (event.touches.length === 2) {
        // Two-finger gesture: moving both fingers together pans the canvas,
        // moving them apart/together pinch-zooms - combined in one transform
        event.preventDefault()

        if (!viewportRef.current) {
          return
        }

        const touch1 = event.touches[0]
        const touch2 = event.touches[1]

        const deltaX = touch2.clientX - touch1.clientX
        const deltaY = touch2.clientY - touch1.clientY
        const distance = Math.sqrt(deltaX ** 2 + deltaY ** 2)

        const rect = viewportRef.current.getBoundingClientRect()
        const midX = (touch1.clientX + touch2.clientX) / 2 - rect.left
        const midY = (touch1.clientY + touch2.clientY) / 2 - rect.top

        if (!lastTouchGesture.current) {
          lastTouchGesture.current = { distance, midX, midY }
          return
        }

        const { x, y, zoom: currentZoom } = transformRef.current
        const scaleChange = distance / lastTouchGesture.current.distance
        const newZoom = clamp(currentZoom * scaleChange, minZoom, maxZoom)
        const zoomRatio = newZoom / currentZoom

        // Keeps the canvas point that was under the previous midpoint
        // anchored under the new midpoint, so panning and zooming combine
        const newX = midX - (lastTouchGesture.current.midX - x) * zoomRatio
        const newY = midY - (lastTouchGesture.current.midY - y) * zoomRatio

        setTransform({ x: newX, y: newY, zoom: newZoom })

        lastTouchGesture.current = { distance, midX, midY }
        return
      }

      lastTouchGesture.current = null
    },
    [setTransform, minZoom, maxZoom]
  )

  // Setup resize observer for the canvas container
  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport || !onResizeCanvas) {
      return
    }

    // Create resize observer to detect container size changes
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === viewport) {
          const { width, height, left, top } = entry.contentRect
          onResizeCanvas({
            height: Math.round(height),
            left: Math.round(left),
            top: Math.round(top),
            width: Math.round(width),
          })
        }
      }
    })

    // // Initial size report
    onResizeCanvas({
      height: Math.round(viewport.clientHeight),
      left: Math.round(viewport.offsetLeft),
      top: Math.round(viewport.offsetTop),
      width: Math.round(viewport.clientWidth),
    })

    // Start observing the viewport
    resizeObserver.observe(viewport)

    return () => {
      resizeObserver.disconnect()
    }
  }, [onResizeCanvas])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) {
      return
    }

    // Auto-scrolling setup
    const autoScrollState = autoScrollStateRef.current

    // Create auto-scroller with the same approach as in flow-tool.tsx
    const autoScroller = new IntervalRunner({
      callback: () => {
        if (!lastMousePos.current) {
          return
        }

        const { zoom: currentZoom } = transformRef.current
        const autoScrollSpeed = SCROLL_SPEED * autoScrollState.scrollSpeedFactor

        let yDirection = 0
        if (autoScrollState.position === 'bottom') {
          yDirection = 1
        }
        if (autoScrollState.position === 'top') {
          yDirection = -1
        }

        let xDirection = 0
        if (autoScrollState.position === 'right') {
          xDirection = 1
        }
        if (autoScrollState.position === 'left') {
          xDirection = -1
        }

        // Update the canvas position
        moveBy(-autoScrollSpeed * xDirection, -autoScrollSpeed * yDirection)

        // Track accumulated auto-scroll for later use if needed
        autoScrollState.y += (autoScrollSpeed / currentZoom) * yDirection
        autoScrollState.x += (autoScrollSpeed / currentZoom) * xDirection
      },
      initialData: undefined,
      time: AUTO_SCROLL_INTERVAL_TIME,
    })

    const handleAutoScroll = (pos: Position): boolean => {
      if (!enableAutoScrolling || !isDraggingRef.current) {
        return false
      }

      if (!viewport) {
        return false
      }
      const containerRect = viewport.getBoundingClientRect()

      // Check if mouse is inside or outside the container
      const isOutside =
        pos.x < containerRect.left ||
        pos.x > containerRect.right ||
        pos.y < containerRect.top ||
        pos.y > containerRect.bottom

      // If outside, determine which edge was crossed
      if (isOutside) {
        // Calculate relative position to container edges
        const relativeToLeft = pos.x - containerRect.left
        const relativeToRight = pos.x - containerRect.right
        const relativeToTop = pos.y - containerRect.top
        const relativeToBottom = pos.y - containerRect.bottom

        // Determine which edge has the largest overshoot
        if (
          relativeToLeft < 0 &&
          Math.abs(relativeToLeft) > Math.abs(relativeToTop) &&
          Math.abs(relativeToLeft) > Math.abs(relativeToBottom)
        ) {
          autoScrollState.position = 'left'
          autoScrollState.scrollSpeedFactor = 1.0 // Full speed when outside
          autoScroller.passData(undefined)
          autoScroller.start()
          return true
        }

        if (
          relativeToRight > 0 &&
          Math.abs(relativeToRight) > Math.abs(relativeToTop) &&
          Math.abs(relativeToRight) > Math.abs(relativeToBottom)
        ) {
          autoScrollState.position = 'right'
          autoScrollState.scrollSpeedFactor = 1.0 // Full speed when outside
          autoScroller.passData(undefined)
          autoScroller.start()
          return true
        }

        if (relativeToTop < 0) {
          autoScrollState.position = 'top'
          autoScrollState.scrollSpeedFactor = 1.0 // Full speed when outside
          autoScroller.passData(undefined)
          autoScroller.start()
          return true
        }

        if (relativeToBottom > 0) {
          autoScrollState.position = 'bottom'
          autoScrollState.scrollSpeedFactor = 1.0 // Full speed when outside
          autoScroller.passData(undefined)
          autoScroller.start()
          return true
        }
      }

      // If inside, check if near edges
      const relativeMousePosition = {
        left: pos.x - containerRect.left,
        top: pos.y - containerRect.top,
      }

      const viewportBottomEdge = containerRect.height - AUTO_SCROLL_THRESHOLD
      const viewportTopEdge = AUTO_SCROLL_THRESHOLD
      const viewportRightEdge = containerRect.width - AUTO_SCROLL_THRESHOLD
      const viewportLeftEdge = AUTO_SCROLL_THRESHOLD

      // Calculate positions relative to edges
      const posBottom = relativeMousePosition.top - viewportBottomEdge
      const posTop = relativeMousePosition.top - viewportTopEdge
      const posRight = relativeMousePosition.left - viewportRightEdge
      const posLeft = relativeMousePosition.left - viewportLeftEdge

      const detectScrollSpeedFactorByOverhang = (overhang: number) => {
        return mapToRange(Math.abs(overhang), 0, AUTO_SCROLL_THRESHOLD, 0, 1)
      }

      const direction = lastMousePos.current?.dir || 'none'

      if (relativeMousePosition.top < viewportTopEdge && direction !== 'down') {
        autoScrollState.position = 'top'
        autoScrollState.scrollSpeedFactor =
          detectScrollSpeedFactorByOverhang(posTop)
        autoScroller.passData(undefined)
        autoScroller.start()
        return true
      }

      if (
        relativeMousePosition.top > viewportBottomEdge &&
        direction !== 'up'
      ) {
        autoScrollState.position = 'bottom'
        autoScrollState.scrollSpeedFactor =
          detectScrollSpeedFactorByOverhang(posBottom)
        autoScroller.passData(undefined)
        autoScroller.start()
        return true
      }

      if (
        relativeMousePosition.left < viewportLeftEdge &&
        direction !== 'right'
      ) {
        autoScrollState.position = 'left'
        autoScrollState.scrollSpeedFactor =
          detectScrollSpeedFactorByOverhang(posLeft)
        autoScroller.passData(undefined)
        autoScroller.start()
        return true
      }

      if (
        relativeMousePosition.left > viewportRightEdge &&
        direction !== 'left'
      ) {
        autoScrollState.position = 'right'
        autoScrollState.scrollSpeedFactor =
          detectScrollSpeedFactorByOverhang(posRight)
        autoScroller.passData(undefined)
        autoScroller.start()
        return true
      }

      // If we got here, no auto-scrolling is needed
      autoScroller.stop()
      return false
    }

    // Subscribe to mousemove event on window to handle auto-scrolling
    const mouseMoveHandler = (event: MouseEvent) => {
      handleMouseMove(event)
      if (lastMousePos.current) {
        handleAutoScroll(lastMousePos.current)
      }
    }

    // Initialize the transform
    setTransform(transformRef.current)

    // Add event listeners
    viewport.addEventListener('wheel', handleZoom, { passive: false })
    viewport.addEventListener('touchstart', handleTouchPanZoom, {
      passive: false,
    })
    viewport.addEventListener('touchmove', handleTouchPanZoom, {
      passive: false,
    })
    viewport.addEventListener('touchend', handleTouchPanZoom, {
      passive: false,
    })

    // Auto-scrolling event listeners - use window instead of container
    // to catch events outside the container
    if (enableAutoScrolling) {
      window.addEventListener('mousemove', mouseMoveHandler)
      viewport.addEventListener('mousedown', handleMouseDown)
      window.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      // Clean up event listeners
      viewport.removeEventListener('wheel', handleZoom)
      viewport.removeEventListener('touchstart', handleTouchPanZoom)
      viewport.removeEventListener('touchmove', handleTouchPanZoom)
      viewport.removeEventListener('touchend', handleTouchPanZoom)

      // Clean up auto-scrolling listeners
      if (enableAutoScrolling) {
        window.removeEventListener('mousemove', mouseMoveHandler)
        viewport.removeEventListener('mousedown', handleMouseDown)
        window.removeEventListener('mouseup', handleMouseUp)
      }

      // Clear all refs for proper cleanup
      lastMousePos.current = null
      lastTouchGesture.current = null
      isDraggingRef.current = false

      // Reset auto-scroll state
      autoScrollStateRef.current = {
        position: 'bottom',
        scrollSpeedFactor: 1,
        x: 0,
        y: 0,
      }

      // Stop any running auto-scrollers
      autoScroller.stop()
    }
  }, [
    minZoom,
    maxZoom,
    zoomSpeed,
    scrollSpeed,
    enableAutoScrolling,
    handleMouseMove,
    handleMouseDown,
    handleMouseUp,
    handleZoom,
    handleTouchPanZoom,
    moveBy,
    setTransform,
  ])

  return {
    contentRef,
    viewportRef,
    ...methods,
  }
}
