import { FONT_REGISTRY } from '@repo/template-fonts'
import type { Font, FontVariant } from '#api/library/entites/font/font.js'
import type { ContentTypeFont } from '#api/library/entites/uploads/content-type.js'
import type { Upload } from '#api/library/entites/uploads/upload.js'
import { createUploadUrl } from '#api/library/services/uploads/create-img-url.js'

export const allowedFormats = ['woff2', 'woff', 'ttf', 'otf'] as const

export const getFontFormat = (upload: Upload): FontVariant['format'] | null => {
  const extension = upload.extension.toLowerCase().replace(/^\./, '')

  if (allowedFormats.includes(extension as FontVariant['format'])) {
    return extension as FontVariant['format']
  }

  return null
}

export const createFontId = (family: Font['family']): Font['id'] => {
  return family
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '') as Font['id']
}

export const getFontFamilyFallback = (upload: Upload): Font['family'] => {
  return upload.displayName
    .replace(/\.[^.]+$/, '')
    .replace(
      /[-_\s]*(thin|extralight|ultralight|light|regular|normal|medium|semibold|demibold|bold|extrabold|ultrabold|black|heavy|italic|oblique)$/i,
      ''
    )
    .trim()
}

export const getVariantWeight = (
  content: ContentTypeFont
): FontVariant['weight'] => {
  const weightAxis = content.variationAxes?.wght

  if (content.isVariable && weightAxis) {
    return `${weightAxis.min} ${weightAxis.max}`
  }

  return String(content.weight)
}

export const getFonts = (uploads: Upload[]): Font[] => {
  const fontUploads: Map<Font['id'], Font> = new Map()

  uploads.forEach((upload) => {
    if (upload.content.type !== 'font') {
      return
    }

    const format = getFontFormat(upload)

    if (!format) {
      return
    }

    const { content } = upload
    const family = content.family || getFontFamilyFallback(upload)

    if (!family) {
      return
    }

    const fontId = createFontId(family)

    if (!fontId) {
      return
    }

    const variant: FontVariant = {
      format,
      src: createUploadUrl({
        origin: '', // relative path
        uploadId: upload.id,
      }),
      style: content.style,
      weight: getVariantWeight(content),
    }

    const font =
      fontUploads.get(fontId) ??
      ({
        category: 'sans-serif',
        fallbacks: [],
        family,
        id: fontId,
        source: 'upload',
        variants: [],
      } satisfies Font)

    const alreadyExists = font.variants.some(
      (existingVariant) =>
        existingVariant.weight === variant.weight &&
        existingVariant.style === variant.style &&
        existingVariant.src === variant.src &&
        existingVariant.format === variant.format
    )

    if (!alreadyExists) {
      font.variants.push(variant)

      font.variants.sort((a, b) => {
        const weightA = Number.parseInt(a.weight, 10)
        const weightB = Number.parseInt(b.weight, 10)

        if (weightA !== weightB) {
          return weightA - weightB
        }

        if (a.style !== b.style) {
          return a.style === 'normal' ? -1 : 1
        }

        return a.format.localeCompare(b.format)
      })
    }

    fontUploads.set(fontId, font)
  })

  const fontMap = new Map<Font['id'], Font>(fontUploads.entries())

  FONT_REGISTRY.forEach((font) => {
    fontMap.set(font.id as Font['id'], {
      ...font,
      id: font.id as Font['id'],
      source: 'system',
    } satisfies Font)
  })

  return Array.from(fontMap.values())
}
