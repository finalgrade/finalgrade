import {
  PAPER_SIZES,
  type PageOrientation,
  PageOrientationSchema,
  type PaperFormat,
} from '@repo/utils'
import type { CSSProperties } from 'react'

const createPageStyleName = (
  pageSize: PaperFormat,
  orientation: PageOrientation
) => {
  return `${pageSize}_${orientation}`
}

const getPageSize = (
  pageSize: PaperFormat,
  orientation: PageOrientation
): {
  widthMm: string
  heightMm: string
} => {
  const size = PAPER_SIZES[pageSize]

  if (orientation === 'landscape') {
    return {
      heightMm: `${size.widthMm}mm`,
      widthMm: `${size.heightMm}mm`,
    }
  }

  return {
    heightMm: `${size.heightMm}mm`,
    widthMm: `${size.widthMm}mm`,
  }
}

const PAGE_FORMAT_STYLES = Object.keys(PAPER_SIZES)
  .flatMap((name) => {
    return PageOrientationSchema.options.map((orientation) => {
      const size = getPageSize(name as PaperFormat, orientation)
      const styleName = createPageStyleName(name as PaperFormat, orientation)

      return `
        @page ${styleName} {
          size: ${size.widthMm} ${size.heightMm};
          margin: 0;
        }
      `
    })
  })
  .join('\n')

export const PAGE_STYLES = `
html,
body {
  margin: 0;
  padding: 0;
}

${PAGE_FORMAT_STYLES}

@media print { 
  .page-break { break-after: page; } 
}
`

export const getPageStyle = ({
  orientation,
  pageSize,
  overflow = 'hidden',
}: {
  pageSize: PaperFormat
  orientation: PageOrientation
  overflow?: 'visible' | 'hidden'
}): CSSProperties => {
  const styleName = createPageStyleName(pageSize, orientation)

  const { widthMm, heightMm } = getPageSize(pageSize, orientation)

  const style: CSSProperties = {
    breakAfter: 'page',
    height: heightMm,
    page: styleName,
    width: widthMm,
  }

  if (overflow === 'hidden') {
    style.overflow = 'hidden'
  }

  return style
}
