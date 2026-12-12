import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import { PAGE_STYLES } from '@repo/api/library/services/document/create-page-styles.js'
import { DocumentView } from '@repo/document-view'
import { useSearch } from '@tanstack/react-router'
import type { FC, ReactNode } from 'react'
import { useActiveSchoolYear } from '@/api/queries.js'
import { useTemplateByName, useTemplateContent } from '@/api/template-hooks.js'
import { SIDEBAR_LEFT_WIDTH } from './const.js'
import { useDocumentPageParams } from './hooks.js'
import { ReportRenderer } from './report-renderer.jsx'

const Root: FC<{
  children?: ReactNode
}> = ({ children }) => {
  const { studentId, semesterId, templateName, pagesPerRow } = useSearch({
    from: '/_authenticated/documents',
  })

  const { classGroupId: classgroupid } = useDocumentPageParams()

  const { data: template } = useTemplateByName({
    semesterId,
    templateName,
  })

  const { data: templateContent } = useTemplateContent({
    semesterId,
    templateName,
  })

  const activeSchoolYear = useActiveSchoolYear()

  const pages = (templateContent?.pages || []).map((pageHtml, index) => {
    // dont use a studentId for this id, because we dont want to rerender every iframe when switching between students
    // to avoid flickering
    const id = `${template?.id}-page-${index}`

    const css = `
      ${templateContent?.css || ''}
      ${PAGE_STYLES}
    `

    const compontent = (
      <ReportRenderer
        key={id}
        pageHtml={pageHtml}
        css={css}
        semesterId={semesterId}
        studentId={studentId}
        templateName={templateName}
        schoolYearId={activeSchoolYear.schoolYearId}
        classGroupId={classgroupid as ClassGroup['id']}
      />
    )

    return {
      component: compontent,
      id,
    }
  })

  return (
    <DocumentView.Root
      pages={pages}
      pagesPerRow={pagesPerRow || 2}
      leftSidebarWidth={SIDEBAR_LEFT_WIDTH}
      initialTransform={{ x: 24, y: 24, zoom: 1 }}
    >
      {children}
    </DocumentView.Root>
  )
}

export const DocumentCanvas = {
  Content: DocumentView.Content,
  Root,
}
