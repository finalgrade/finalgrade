import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import { createPageStyles } from '@repo/api/library/services/document/create-page-styles.js'
import { DocumentView } from '@repo/document-view'
import { useSearch } from '@tanstack/react-router'
import type { FC, ReactNode } from 'react'
import { useActiveSchoolYear } from '@/api/queries.js'
import { useTemplate, useTemplateContent } from '@/api/template-hooks.js'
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

  const { data: template } = useTemplate(templateName)
  const { data: templateContent } = useTemplateContent(templateName)
  const activeSchoolYear = useActiveSchoolYear()

  const pages = (templateContent?.pages || []).map((pageHtml, index) => {
    // dont use a studentId for this id, because we dont want to rerender every iframe when switching between students
    // to avoid flickering
    const id = `${templateName}-page-${index}`

    const pageStyles = createPageStyles({
      orientation: template?.page?.orientation || 'portrait',
      overflow: template?.page?.overflow || 'hidden',
      pageSize: template?.page?.size || 'A4',
    })

    const css = `
      ${templateContent?.css || ''}
      body {
        margin: 0;
        padding: 0;
      }
      ${pageStyles}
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
      pageSizeMm={template?.page}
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
