import { createStore } from '@tanstack/react-store'

export const canvasStore = createStore<{
  pages: Array<{
    id: string
    widthPx: number
    heightPx: number
  }>
}>({
  pages: [],
})
