import { create, type Font, type FontCollection } from 'fontkit'
import type { ContentTypeFont } from '#api/library/entites/uploads/content-type.js'

const getFont = (font: Font | FontCollection): Font => {
  if ('fonts' in font) {
    if (font.fonts.length === 0) {
      throw new Error('Empty font collection')
    }

    return font.fonts[0]
  }

  return font
}

export const analyseFontFile = (fileBuffer: Buffer): ContentTypeFont => {
  const font = getFont(create(fileBuffer))

  const style: ContentTypeFont['style'] =
    font['OS/2'].fsSelection.italic ||
    font.subfamilyName?.toLowerCase().includes('italic')
      ? 'italic'
      : 'normal'

  const rawVariationAxes = font.variationAxes ?? {}

  const variationAxes =
    Object.keys(rawVariationAxes).length > 0
      ? Object.fromEntries(
          Object.entries(rawVariationAxes)
            .flatMap(([tag, axis]) => (axis ? [{ axis, tag }] : []))
            .map(({ tag, axis }) => [
              tag,
              {
                default: axis.default,
                max: axis.max,
                min: axis.min,
              },
            ])
        )
      : undefined

  const isVariable = Object.keys(rawVariationAxes).length > 0


  if(!font.fullName || !font.familyName || !font.postscriptName || !font.subfamilyName) {
    throw new Error('Font is missing required properties')
  }

  return {
    family: font.familyName,
    fullName: font.fullName,

    isVariable,
    postscriptName: font.postscriptName,

    style,
    subfamily: font.subfamilyName,
    type: 'font',

    variationAxes,

    // offizielles OpenType Weight
    weight: font['OS/2'].usWeightClass,
  }
}
