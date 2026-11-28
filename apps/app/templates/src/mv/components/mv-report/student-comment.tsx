import { SYMBOLS } from '@repo/utils'
import type { FC } from 'react'
import { useReportData } from '../../data/use-report-data.jsx'
import { Article } from '../article.js'

export const ReportComment: FC<{
  className?: string
}> = ({ className }) => {
  const reportData = useReportData()
  const { isCommentVisible } = reportData.style

  if (!isCommentVisible) {
    return null
  }

  return (
    <div className={className}>
      <Article.Root>
        <Article.Header>Vermerke</Article.Header>
        <Article.Content>
          {reportData.studentComment || SYMBOLS.none}
        </Article.Content>
      </Article.Root>
    </div>
  )
}
