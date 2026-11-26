import type { Brand } from '@repo/utils'

export type FontId = Brand<string, 'FontId'>

export interface FontVariant {
  format: 'woff2' | 'woff' | 'ttf' | 'otf'
  src: string
  style: 'normal' | 'italic'
  weight: string
}

export interface Font {
  category: 'sans-serif' | 'serif' | 'monospace'
  fallbacks: string[]
  family: string
  id: FontId
  source: 'system' | 'upload'
  variants: FontVariant[]
}
