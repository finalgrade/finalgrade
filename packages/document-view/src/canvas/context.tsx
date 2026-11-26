import { createContext, use } from 'react'

interface CanvasContextType {
  contentRef: React.RefObject<HTMLElement | null>
  viewportRef: React.RefObject<HTMLElement | null>
  style?: React.CSSProperties
  className?: string
  methods: {
    setZoom: (fn: (zoomLevel: number) => number) => void
  }
}

export const CanvasContext = createContext<CanvasContextType | null>(null)

export const useCanvasContext = () => {
  const context = use(CanvasContext)
  if (!context) {
    throw new Error(
      'Canvas compound components must be used within a Canvas component'
    )
  }
  return context
}

export const useCanvasMethods = (): CanvasContextType['methods'] => {
  const context = useCanvasContext()
  return context.methods
}
