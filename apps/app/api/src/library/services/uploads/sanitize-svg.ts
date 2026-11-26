import createDOMPurify from 'dompurify'
import { XMLParser } from 'fast-xml-parser'
import { JSDOM } from 'jsdom'

const window = new JSDOM('').window
const DOMPurify = createDOMPurify(window as any)

export const sanitizeSVG = (svgContent: Buffer): Buffer => {
  const svgString = svgContent.toString('utf-8')

  // XML Validierung
  const parser = new XMLParser({
    ignoreAttributes: false,
  })

  try {
    const parsed = parser.parse(svgString)

    if (!parsed.svg) {
      throw new Error('Invalid SVG file: Missing <svg> root element')
    }
  } catch {
    throw new Error('Failed to parse SVG file')
  }

  // Sanitizing mit DOMPurify
  const cleanSvg = DOMPurify.sanitize(svgString, {
    USE_PROFILES: { svg: true, svgFilters: true },
  })

  if (!cleanSvg.includes('<svg')) {
    throw new Error('Sanitized SVG is invalid')
  }

  return Buffer.from(cleanSvg, 'utf-8')
}
