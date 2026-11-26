import type { ReactNode } from 'react'

export interface FieldCommonProps {
  id: string
  label?: ReactNode
  description?: ReactNode
  error?: ReactNode
  className?: string
  orientation?: 'horizontal' | 'vertical' | 'responsive'
}
