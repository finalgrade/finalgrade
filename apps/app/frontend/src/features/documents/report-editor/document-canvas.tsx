/* eslint-disable @eslint-react/set-state-in-effect */
import type { DocumentDataV1 } from '@repo/api/library/contracts/document-data/v1/document-data-schema.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { TemplateName } from '@repo/api/library/entites/templates/template.js'
import { PAGE_STYLES } from '@repo/api/library/services/document/create-page-styles.js'
import {
  DocumentRenderer,
  DocumentView,
  renderDocumentTemplateReactComponent,
} from '@repo/document-view'
import { useSearch } from '@tanstack/react-router'
import { type FC, type ReactNode, useEffect, useState } from 'react'
import { useActiveSchoolYear } from '@/api/queries.js'
import { useTemplateContent } from '@/api/template-hooks.js'
import { SIDEBAR_LEFT_WIDTH } from './const.js'
import { useDocumentPageParams } from './hooks.js'
import { useSubscribeToDocumentData } from './use-subscribe-to-document-data.jsx'

const Root: FC<{
  children?: ReactNode
}> = ({ children }) => {
  const { studentId, semesterId, templateName, pagesPerRow } = useSearch({
    from: '/_authenticated/documents',
  })

  const { classGroupId: classgroupid } = useDocumentPageParams()

  const { data: templateContent } = useTemplateContent({
    semesterId,
    templateName,
  })

  const activeSchoolYear = useActiveSchoolYear()

  const [input, setInput] = useState<{
    studentId: Student['id']
    templateName: TemplateName
    semesterId: Semester['id']
    documentData: DocumentDataV1
    fontCss: string
  } | null>(null)

  const [rendered, setRendered] = useState<{
    html: string | null
    fontCss: string
  }>({ fontCss: '', html: null })

  const [renderError, setRenderError] = useState<Error | null>(null)

  useSubscribeToDocumentData({
    classGroupId: classgroupid,
    onDocumentDataChange: ({ documentData, fontCss }) => {
      setInput({ documentData, fontCss, semesterId, studentId, templateName })
    },
    schoolYearId: activeSchoolYear.schoolYearId,
    semesterId,
    studentId,
    templateName,
  })

  useEffect(() => {
    let active = true
    if (
      !input ||
      input.semesterId !== semesterId ||
      input.templateName !== templateName ||
      !templateContent
    ) {
      setRendered({ fontCss: '', html: null })
      setRenderError(null)
      return
    }

    if (input.studentId !== studentId) {
      return
    }

    renderDocumentTemplateReactComponent(
      templateContent.component,
      input.documentData
    )
      .then((html) => {
        if (active) {
          setRendered({
            fontCss: input.fontCss,
            html,
          })
          setRenderError(null)
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setRenderError(
            error instanceof Error ? error : new Error(String(error))
          )
        }
      })

    return () => {
      active = false
    }
  }, [input, semesterId, studentId, templateContent, templateName])

  if (renderError) {
    throw renderError
  }

  const css = `${templateContent?.css || ''}\n${PAGE_STYLES}`

  return (
    <DocumentView.Root
      document={
        rendered.html === null ? null : (
          <DocumentRenderer
            key={`${templateName}@${semesterId}`}
            documentCss={css}
            fontCss={rendered.fontCss}
            html={rendered.html}
            pagesPerRow={pagesPerRow || 2}
          />
        )
      }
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
