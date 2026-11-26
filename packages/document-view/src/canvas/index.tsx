import type { ReactNode } from 'react'
import { CanvasContext, useCanvasContext } from './context.js'
import type { Bounds, UseScrollableCanvasOptions } from './types.js'
import { useScrollableCanvas } from './use-scrollable-canvas.js'

export interface CanvasProps extends UseScrollableCanvasOptions {
  className?: string
  children?: ReactNode
  style?: React.CSSProperties
  onWheel?: (event: WheelEvent) => boolean
  onResizeCanvas?: (bounds: Bounds) => void
  stageX?: number
  stageY?: number
  zoomLevel?: number
  minZoom?: number
  maxZoom?: number
}

interface ContentProps {
  children?: ReactNode
  className?: string
  style?: React.CSSProperties
}

const Root = ({
  className,
  children,
  style,
  onWheel,
  ...options
}: CanvasProps) => {
  const { viewportRef, contentRef, ...methods } = useScrollableCanvas({
    ...options,
    customWheelHandler: onWheel,
  })

  const setZoom = (fn: (zoomLevel: number) => number) => {
    const currentZoom = methods.getTransform().zoom
    const newZoom = fn(currentZoom)
    methods.zoom(newZoom)
  }

  return (
    <CanvasContext
      value={{
        className,
        contentRef,
        methods: { setZoom },
        style,
        viewportRef,
      }}
    >
      {children}
    </CanvasContext>
  )
}

const Content = ({
  children,
  className: contentClassName,
  style: contentStyle,
}: ContentProps) => {
  const {
    contentRef,
    viewportRef,
    className: viewportClassName,
    style: viewportStyle,
  } = useCanvasContext()

  return (
    <div
      ref={viewportRef as React.RefObject<HTMLDivElement>}
      style={{
        overflow: 'hidden',
        position: 'relative',
        touchAction: 'none',
        ...viewportStyle,
      }}
      className={viewportClassName}
      data-testid="canvas-viewport"
    >
      <div
        ref={contentRef as any}
        style={{
          height: '100%',
          left: 0,
          position: 'absolute',
          top: 0,
          transformOrigin: '0 0',
          width: '100%',
          ...contentStyle,
        }}
        className={contentClassName}
      >
        {children}
      </div>
    </div>
  )
}

export const Canvas = {
  Root,
  Stage: Content,
}
