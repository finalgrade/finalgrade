import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { DocumentRenderer, type DocumentRendererRef } from '@repo/document-view'
import React, { type FC, memo, useRef } from 'react'
import { useSubscribeToDocumentData } from './use-subscribe-to-document-data.jsx'

export const ReportRenderer: FC<{
  pageHtml: string
  studentId: Student['id']
  css: string
  semesterId: Semester['id']
  schoolYearId: SchoolYearId
  classGroupId: ClassGroup['id']
  templateName: Template['name']
}> = memo(
  ({
    pageHtml,
    css,
    semesterId,
    studentId,
    schoolYearId,
    classGroupId,
    templateName,
  }) => {
    const iframeRef = useRef<DocumentRendererRef>(null)

    useSubscribeToDocumentData({
      classGroupId,
      onDocumentDataChange: ({ documentData, fontCss }) => {
        iframeRef.current?.postData(documentData)
        iframeRef.current?.postCss(fontCss)
      },
      schoolYearId,
      semesterId,
      studentId,
      templateName,
    })

    return (
      <DocumentRenderer ref={iframeRef} documentCss={css} pageHtml={pageHtml} />
    )
  }
)
