import { getPageStyle } from '@repo/api/library/services/document/create-page-styles.js'
import type { PageOrientation, PaperFormat } from '@repo/utils'
import type { FC, ReactNode } from 'react'

export const Page: FC<{
  orientation?: PageOrientation
  size?: PaperFormat
  overflow?: 'visible' | 'hidden'
  children?: ReactNode
  className?: string
}> = ({
  orientation = 'portrait',
  size = 'A4',
  overflow = 'hidden',
  ...props
}) => {
  const style = getPageStyle({ orientation, overflow, pageSize: size })

  return <div {...props} data-document-page="" style={style} />
}
