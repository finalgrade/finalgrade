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

export const calculateGridWidthAndHeight = ({
  pageWidthPx,
  pageHeightPx,
  pageCount,
  gap,
  pagesPerRow,
}: {
  pageWidthPx: number
  pageHeightPx: number
  pageCount: number
  gap: number
  pagesPerRow: number
}): {
  width: number
  height: number
} => {
  const rows = Math.ceil(pageCount / pagesPerRow)

  if (rows === 0) {
    return { height: 0, width: 0 }
  }

  const width = pagesPerRow * pageWidthPx + (pagesPerRow - 1) * gap
  const height = rows * pageHeightPx + (rows - 1) * gap

  return { height: Math.round(height), width: Math.round(width) }
}
