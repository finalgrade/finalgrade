import { chunk } from 'remeda'

export const calculatePageStagePosition = ({
  pageWidthPx,
  pageHeightPx,
  index,
  gap,
  pagesPerRow,
}: {
  index: number
  pageWidthPx: number
  pageHeightPx: number
  gap: number
  pagesPerRow: number
}): {
  x: number
  y: number
} => {
  const row = Math.floor(index / pagesPerRow)
  const col = index % pagesPerRow
  const x = col * (pageWidthPx + gap)
  const y = row * (pageHeightPx + gap)

  return { x: Math.round(x), y: Math.round(y) }
}

export const calculateStageDimensions = ({
  pages,
  gap,
  pagesPerRow,
}: {
  pages: Array<{
    widthPx: number
    heightPx: number
  }>
  gap: number
  pagesPerRow: number
}): {
  width: number
  height: number
} => {
  if (pages.length === 0) {
    return { height: 0, width: 0 }
  }

  const pageChunks = chunk(pages, pagesPerRow)

  const pageChunkDimensions = pageChunks.map((pageChunk) => {
    const width = pageChunk.reduce((acc, page) => acc + page.widthPx + gap, 0)
    const height = Math.max(...pageChunk.map((page) => page.heightPx))

    return { height, width }
  })

  const width = Math.max(...pageChunkDimensions.map((c) => c.width))
  const height = pageChunkDimensions.reduce((acc, c) => acc + c.height + gap, 0)

  return { height: Math.round(height), width: Math.round(width) }
}
