import type { Font, FontId } from './types.js'

const quoteFamily = (value: string) => `"${value.replaceAll('"', '\\"')}"`

export const buildFontFaceCss = (fonts: Font[]): string => {
  const fontMap = new Map<FontId, Font>()
  fonts.forEach((font) => {
    fontMap.set(font.id, font)
  })

  return [...fontMap.values()]
    .flatMap((font) => {
      return font.variants.map((variant) => {
        const format = variant.format ?? 'woff2'
        return [
          '@font-face {',
          `  font-family: ${quoteFamily(font.family)};`,
          `  src: url("${variant.src}") format("${format}");`,
          `  font-style: ${variant.style};`,
          `  font-weight: ${variant.weight};`,
          '  font-display: swap;',
          '}',
        ].join('\n')
      })
    })
    .join('\n\n')
}
