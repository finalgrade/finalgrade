import z from 'zod'

export const MAX_IMAGE_SIZE = {
  height: 5000,
  width: 5000,
}

export const AllowedPixelImageMimetypeSchema = z.enum([
  'image/jpeg',
  'image/png',
  'image/webp',
])

export type AllowedPixelImageMimetype = z.infer<
  typeof AllowedPixelImageMimetypeSchema
>

export const AllowedSVGMimetypeSchema = z.enum(['image/svg+xml'])

export const AllowedFontMimetypeSchema = z.enum([
  'font/woff',
  'font/woff2',
  'font/ttf',
  'font/otf',
])

export type AllowedFontMimetype = z.infer<typeof AllowedFontMimetypeSchema>

export const AllowedImageMimetypeSchema = z.enum([
  ...AllowedPixelImageMimetypeSchema.options,
  ...AllowedSVGMimetypeSchema.options,
  ...AllowedFontMimetypeSchema.options,
])

export const AllowedMimetypeSchema = z.enum([
  ...AllowedImageMimetypeSchema.options,
])

export type AllowedMimetype = z.infer<typeof AllowedMimetypeSchema>

export const ALLOWED_FILE_COUNT = 10

export const FileExtensionSchema = z.enum(
  [
    '.jpg',
    '.jpeg',
    '.png',
    '.webp',
    '.svg',
    '.woff',
    '.woff2',
    '.ttf',
    '.otf',
  ] as const,
  'Invalid file extension'
)

export const ImageSizeSchema = z.enum(['original', 'sm', 'md', 'lg'] as const)

export type ImageSize = z.infer<typeof ImageSizeSchema>

export const imageSizeMap: Record<
  Exclude<ImageSize, 'original'>,
  { width: number }
> = {
  lg: { width: 1280 },
  md: { width: 640 },
  sm: { width: 320 },
}
