import z from 'zod'
import type { Font } from './types.js'

export const FONT_REGISTRY = [
  {
    category: 'sans-serif',
    fallbacks: ['Arial', 'sans-serif'],
    family: 'Inter',
    id: 'inter' as const,
    variants: [
      {
        format: 'woff2',
        src: '/fonts/inter/inter-latin-wght-normal.woff2',
        style: 'normal',
        weight: '100 900',
      },
    ],
  },

  {
    category: 'serif',
    fallbacks: ['Arial', 'sans-serif'],
    family: 'Merriweather',
    id: 'merriweather' as const,
    variants: [
      {
        format: 'woff2',
        src: '/fonts/merriweather/merriweather-latin-wght-normal.woff2',
        style: 'normal',
        weight: '300 900',
      },
    ],
  },

  {
    category: 'serif',
    fallbacks: ['Georgia', 'serif'],
    family: 'Roboto Slab',
    id: 'roboto-slab' as const,
    variants: [
      {
        format: 'woff2',
        src: '/fonts/roboto-slab/roboto-slab-latin-wght-normal.woff2',
        style: 'normal',
        weight: '100 900',
      },
    ],
  },

  {
    category: 'sans-serif',
    fallbacks: ['Arial', 'sans-serif'],
    family: 'Open Sans',
    id: 'open-sans' as const,
    variants: [
      {
        format: 'woff2',
        src: '/fonts/open-sans/open-sans-latin-wght-normal.woff2',
        style: 'normal',
        weight: '300 800',
      },
      {
        format: 'woff2',
        src: '/fonts/open-sans/open-sans-latin-wght-italic.woff2',
        style: 'italic',
        weight: '300 800',
      },
    ],
  },

  {
    category: 'sans-serif',
    fallbacks: ['Arial', 'sans-serif'],
    family: 'IBM Plex Sans',
    id: 'ibm-plex-sans' as const,
    variants: [
      {
        format: 'woff2',
        src: '/fonts/ibm-plex-sans/ibm-plex-sans-latin-wght-normal.woff2',
        style: 'normal',
        weight: '100 700',
      },
      {
        format: 'woff2',
        src: '/fonts/ibm-plex-sans/ibm-plex-sans-latin-wght-italic.woff2',
        style: 'italic',
        weight: '100 700',
      },
    ],
  },

  {
    category: 'serif',
    fallbacks: ['Georgia', 'Times New Roman', 'serif'],
    family: 'Source Serif 4',
    id: 'source-serif-4' as const,
    variants: [
      {
        format: 'woff2',
        src: '/fonts/source-serif-4/source-serif-4-latin-wght-normal.woff2',
        style: 'normal',
        weight: '200 900',
      },
      {
        format: 'woff2',
        src: '/fonts/source-serif-4/source-serif-4-latin-wght-italic.woff2',
        style: 'italic',
        weight: '200 900',
      },
    ],
  },

  {
    category: 'sans-serif',
    fallbacks: ['Arial', 'sans-serif'],
    family: 'Noto Sans',
    id: 'noto-sans' as const,
    variants: [
      {
        format: 'woff2',
        src: '/fonts/noto-sans/noto-sans-latin-wght-normal.woff2',
        style: 'normal',
        weight: '100 900',
      },
      {
        format: 'woff2',
        src: '/fonts/noto-sans/noto-sans-latin-wght-italic.woff2',
        style: 'italic',
        weight: '100 900',
      },
    ],
  },

  {
    category: 'sans-serif',
    fallbacks: ['Arial', 'sans-serif'],
    family: 'Atkinson Hyperlegible Next',
    id: 'atkinson-hyperlegible-next' as const,
    variants: [
      {
        format: 'woff2',
        src: '/fonts/atkinson-hyperlegible-next/atkinson-hyperlegible-next-latin-wght-normal.woff2',
        style: 'normal',
        weight: '200 800',
      },
      {
        format: 'woff2',
        src: '/fonts/atkinson-hyperlegible-next/atkinson-hyperlegible-next-latin-wght-italic.woff2',
        style: 'italic',
        weight: '200 800',
      },
    ],
  },
] satisfies Array<Omit<Font, 'id' | 'source'> & { id: string }>

export type RegisteredFontId = (typeof FONT_REGISTRY)[number]['id']

export const DEFAULT_REGISTERED_FONT_ID: RegisteredFontId = 'inter'

export const RegisteredFontIdSchema = z
  .string()
  .transform((value) => value as RegisteredFontId)
  .refine((value) => FONT_REGISTRY.some((font) => font.id === value), {
    message: 'Invalid font id',
  })
  .catch(() => DEFAULT_REGISTERED_FONT_ID)
