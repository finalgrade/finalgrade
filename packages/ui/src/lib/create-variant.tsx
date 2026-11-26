import clsx from 'clsx'
import { useMemo } from 'react'
import { twMerge } from 'tailwind-merge'

// credits: https://github.com/slicknode/stylemapper
// similar: https://cva.style/docs/getting-started

export type PropValue = string | number | boolean

export type BooleanToLiteral<T> = T extends boolean
  ? T extends true
    ? 'true'
    : 'false'
  : T

export type StyleMapper<V extends Record<string, PropValue>> = {
  base?: string
  variants?: Partial<{
    [K in keyof V]: Partial<Record<BooleanToLiteral<V[K]>, string>>
  }>
  compoundVariants?: Array<
    Partial<{
      [K in keyof V]: V[K] | V[K][]
    }> & { className: string }
  >
}

export const createVariant = <V extends Record<string, PropValue>>(
  variants: V,
  style: StyleMapper<V>
): string => {
  const variantClassNames = Object.keys(variants).reduce((acc, variantName) => {
    const variant = variants[variantName]
    let variantKey = variant as string | number

    if (typeof variant === 'boolean') {
      variantKey = variant === true ? 'true' : 'false'
    }

    const variantStyleMap = style.variants?.[variantName]

    const className: string = variantStyleMap?.[variantKey] || ''

    if (!className) {
      return acc
    }

    return acc !== '' ? `${acc} ${className}` : className
  }, '')

  const compoundVariantClassNames =
    style.compoundVariants?.reduce((acc, compoundVariant) => {
      if (!compoundVariant.className) {
        return acc
      }

      const variantMatched = Object.keys(compoundVariant).every((variant) => {
        if (variant === 'className') {
          return true
        }
        if (variant in variants) {
          if (Array.isArray(compoundVariant[variant])) {
            return (compoundVariant[variant] as string[]).includes(
              variants[variant] as string
            )
          }
          return compoundVariant[variant] === variants[variant]
        }

        return false
      })

      if (!variantMatched) {
        return acc
      }

      const className = compoundVariant.className

      return acc !== '' ? `${acc} ${className}` : className
    }, '') || ''

  return twMerge(
    clsx([style.base, variantClassNames, compoundVariantClassNames])
  )
}

export const useVariant = <V extends Record<string, PropValue>>(
  variants: V,
  style: StyleMapper<V>
): string => {
  return useMemo(
    () => createVariant(variants, style),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    Object.values(variants)
  )
}
