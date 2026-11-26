import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { createFileRoute } from '@tanstack/react-router'
import { textTemplateCollection } from '@/api/db/text-template.js'
import { uploadCollection } from '@/api/db/upload.js'
import {
  ReportDetailsTabNameSchema,
  type TabName,
} from '@/features/documents/report-editor/const.js'

export type DocumentRouteSearch = {
  classGroupId: ClassGroup['id']
  studentId: Student['id']
  semesterId: Semester['id']
  templateName: Template['name']
  isUiCollapsed: boolean
  mode: 'document' | 'template'
  templateDetailsIsOpen: boolean
  pagesPerRow: number
  activeBatchDialogTab: TabName
  batchDialogIsOpen: boolean
  studentDetailsIsOpen: boolean
  printDialogIsOpen: boolean
}

export const Route = createFileRoute('/_authenticated/documents')({
  beforeLoad: () => {
    uploadCollection.preload()
    textTemplateCollection.preload()
  },
  validateSearch: (
    search: Partial<DocumentRouteSearch>
  ): DocumentRouteSearch => {
    const activeBatchDialogTab = ReportDetailsTabNameSchema.parse(
      search.activeBatchDialogTab
    )

    return {
      activeBatchDialogTab,
      batchDialogIsOpen: !!search?.batchDialogIsOpen,
      classGroupId: (search?.classGroupId || '') as ClassGroup['id'],
      isUiCollapsed: !!search?.isUiCollapsed,
      mode: search?.mode || 'document',
      pagesPerRow: search?.pagesPerRow ? Number(search.pagesPerRow) : 1,
      printDialogIsOpen: !!search?.printDialogIsOpen,
      semesterId: (search?.semesterId || '') as Semester['id'],
      studentDetailsIsOpen: !!search?.studentDetailsIsOpen,
      studentId: (search?.studentId || '') as Student['id'],
      templateDetailsIsOpen: !!search?.templateDetailsIsOpen,
      templateName: (search?.templateName || '') as Template['name'],
    }
  },
})
