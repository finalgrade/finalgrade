import { buildFontFaceCss } from './build-font-face-css'
import type { Font } from './types.js'

const buildFontFamilyStack = (font: Font) => {
  const fallback = font.fallbacks.join(', ')
  return `"${font.family}", ${fallback}`
}

export interface FontSlot {
  fontId: Font['id']
  fontVarNames: string[]
}

export const buildFontVarsCss = (fonts: Font[], slots: FontSlot[]): string => {
  const fontMap = new Map<Font['id'], Font>()

  fonts.forEach((font) => {
    fontMap.set(font.id, font)
  })

  const varsCss = slots.flatMap((slot) => {
    const font = fontMap.get(slot.fontId)
    if (!font) {
      return []
    }
    return slot.fontVarNames.map(
      (varName) => `  ${varName}: ${buildFontFamilyStack(font)};`
    )
  })

  return [':root {', ...varsCss, '}'].join('\n')
}

export const buildTemplateFontCss = (
  fonts: Font[],
  slots: FontSlot[]
): string => {
  const fontMap = new Map<Font['id'], Font>()

  fonts.forEach((font) => {
    fontMap.set(font.id, font)
  })

  const faceCss = buildFontFaceCss(
    slots.flatMap((slot) => fontMap.get(slot.fontId) || [])
  )

  return `${faceCss}\n\n${buildFontVarsCss(fonts, slots)}`
}
