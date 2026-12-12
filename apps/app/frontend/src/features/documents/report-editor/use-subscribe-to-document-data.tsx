import type { DocumentDataV1 } from '@repo/api/library/contracts/document-data/v1/document-data-schema.js'
import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { DocumentData } from '@repo/api/library/entites/document-data/document-data.js'
import { toDocumentDataVersion } from '@repo/api/library/entites/document-data/output/to-document-data-version.js'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { TextTemplateVariantParser } from '@repo/api/library/entites/text-template/text-template-variant-parser.js'
import { getTemplateOptionConfigsOverrideMap } from '@repo/api/library/services/document/helper/option-helper.js'
import type { TextTemplateOutput } from '@repo/api/library/services/text-templates/dto/output.js'
import { buildTemplateFontCss } from '@repo/template-fonts'
import { Debouncer } from '@tanstack/react-pacer'
import { produce } from 'immer'
import React, { type FC, useEffect } from 'react'
import { API_URL } from '@/api/adapters/hono.js'
import { fontCollection } from '@/api/db/font.js'
import { subjectCollection } from '@/api/db/subjects.js'
import { textTemplateCollection } from '@/api/db/text-template.js'
import { uploadCollection } from '@/api/db/upload.js'
import { useTemplateByName } from '@/api/template-hooks.js'
import {
  type StudentLiveFormState,
  useStudentLiveFormStore,
} from './live-form-store/student.js'
import {
  type TemplateLiveFormState,
  useTemplateLiveFormStore,
} from './live-form-store/template.js'
import { useClassGroupsDocumentData } from './use-document-data.jsx'

const modifyStudentDocumentData = ({
  documentData,
  studentLiveFormState,
  templateLiveFormState,
  textTemplates,
  semesterOptions,
}: {
  documentData: DocumentData
  studentLiveFormState: StudentLiveFormState
  templateLiveFormState: TemplateLiveFormState
  textTemplates: TextTemplateOutput[]
  semesterOptions: DocumentData['semesters'][0]['semesterOptions']
}): DocumentData => {
  const textTemplateVariantParser = new TextTemplateVariantParser(textTemplates)

  return produce(documentData, (draft) => {
    if (templateLiveFormState.values) {
      draft.template.overrides.semesterOptions =
        getTemplateOptionConfigsOverrideMap(
          templateLiveFormState.values.semesterOptionsConfigs
        )

      draft.template.overrides.styleOptions =
        templateLiveFormState.values.styleOptionConfig

      draft.template.overrides.defaultPresetsByGradeLevel =
        templateLiveFormState.values.defaultBaseSettingsPresetsByGradeLevel
    }

    draft.semesters = documentData.semesters.map((s) => {
      if (s.semester.id !== studentLiveFormState.semesterId) {
        return s
      }

      return {
        ...s,

        absence: {
          semesterExcused:
            studentLiveFormState.values?.absenceExcused ??
            s.absence.semesterExcused,

          semesterUnexcused:
            studentLiveFormState.values?.absenceUnexcused ??
            s.absence.semesterUnexcused,
        },

        comments: {
          performance: {
            additionalComment: s.comments.performance.additionalComment,
            selectedTemplates:
              studentLiveFormState.values?.comments.performance.selectedTemplates.map(
                (t) => {
                  return textTemplateVariantParser.getContent(
                    t.templateId,
                    t.variantIds
                  )
                }
              ) ?? s.comments.performance.selectedTemplates,
          },
          student: {
            ...s.comments.student,

            additionalComment: s.comments.student.additionalComment,

            selectedTemplates:
              studentLiveFormState.values?.comments.student.selectedTemplates.map(
                (t) => {
                  return textTemplateVariantParser.getContent(
                    t.templateId,
                    t.variantIds
                  )
                }
              ) ?? s.comments.student.selectedTemplates,
          },
        },
        hasPromotionRisk:
          studentLiveFormState.values?.hasPromotionRisk ?? s.hasPromotionRisk,

        isPromoted: studentLiveFormState.values?.isPromoted ?? s.isPromoted,

        narrativeEvaluation:
          studentLiveFormState.values?.narrativeEvaluation ??
          s.narrativeEvaluation,

        semesterOptions,
      }
    })
  })
}

export const useSubscribeToDocumentData: FC<{
  studentId: Student['id']
  semesterId: Semester['id']
  schoolYearId: SchoolYearId
  classGroupId: ClassGroup['id']
  templateName: Template['name']
  onDocumentDataChange?: (data: {
    documentData: DocumentDataV1
    fontCss: string
  }) => void
}> = ({
  semesterId,
  studentId,
  schoolYearId,
  classGroupId,
  templateName,
  onDocumentDataChange,
}) => {
  const classGroupsDocumentData = useClassGroupsDocumentData({
    classGroupId,
    semesterId,
    templateName,
  })

  const { data: template } = useTemplateByName({ semesterId, templateName })

  const pushDataRef = React.useRef<() => void>(() => {})

  pushDataRef.current = () => {
    if (!template) {
      return
    }

    const documentData = classGroupsDocumentData.data.find(
      (d) => d.student.id === studentId
    )

    if (!documentData) {
      return
    }

    const studentLiveFormState = useStudentLiveFormStore.getState()
    const templateLiveFormState = useTemplateLiveFormStore.getState()

    const textTemplates = [...textTemplateCollection.values()]

    const uploads = uploadCollection.map((upload) => ({
      content: upload.content,
      id: upload.id,
      mimeType: upload.mimeType,
    }))

    const subjects = subjectCollection.map((subject) => ({
      curriculumItemId: subject.curriculumItemId,
      id: subject.id,
    }))

    const fonts = fontCollection.map((font) => font)

    const currentSemesterOptions =
      documentData.semesters.find((s) => s.semester.id === semesterId)
        ?.semesterOptions ?? {}

    const modifiedStudentDocumentData = modifyStudentDocumentData({
      documentData,
      semesterOptions:
        studentLiveFormState.values?.semesterOptionsOverrideMap ??
        currentSemesterOptions,
      studentLiveFormState,
      templateLiveFormState,
      textTemplates,
    })

    const studentDocumentData = toDocumentDataVersion(
      modifiedStudentDocumentData,
      {
        origin: API_URL,
        subjects,
        uploads,
        version: template.documentDataVersion,
      }
    )

    const fontCss = buildTemplateFontCss(
      fonts,
      studentDocumentData.activeSemester?.fontSlots || []
    )

    onDocumentDataChange?.({
      documentData: studentDocumentData,
      fontCss,
    })
  }

  const debouncedPushDataRef = React.useRef<Debouncer<() => void> | null>(null)

  if (!debouncedPushDataRef.current) {
    debouncedPushDataRef.current = new Debouncer(
      () => {
        pushDataRef.current()
      },
      {
        wait: 200,
      }
    )
  }

  const debouncedPushData = debouncedPushDataRef.current

  // update view on changes
  useEffect(() => {
    debouncedPushData.maybeExecute()
  }, [
    classGroupsDocumentData,
    debouncedPushData,
    semesterId,
    studentId,
    templateName,
    template,
    classGroupId,
    schoolYearId,
  ])

  useEffect(() => {
    return () => {
      debouncedPushData.cancel()
    }
  }, [debouncedPushData])

  useEffect(() => {
    const unsubFromStudentLiveForm = useStudentLiveFormStore.subscribe(
      (state, prevState) => {
        const isSameStudent = state.studentId === studentId
        const isSameSemester = state.semesterId === semesterId

        const wasSameStudent = prevState.studentId === studentId
        const wasSameSemester = prevState.semesterId === semesterId

        const becameRelevant =
          isSameStudent &&
          isSameSemester &&
          (!wasSameStudent || !wasSameSemester)

        const valuesChanged = state.values !== prevState.values

        if (
          isSameStudent &&
          isSameSemester &&
          state.values &&
          (valuesChanged || becameRelevant)
        ) {
          debouncedPushData.maybeExecute()
        }
      }
    )

    const unsubFromTemplateLiveForm = useTemplateLiveFormStore.subscribe(
      (state, prevState) => {
        const isSameTemplate = state.templateName === templateName
        const wasSameTemplate = prevState.templateName === templateName

        const becameRelevant = isSameTemplate && !wasSameTemplate
        const valuesChanged = state.values !== prevState.values

        if (
          isSameTemplate &&
          state.values &&
          (valuesChanged || becameRelevant)
        ) {
          debouncedPushData.maybeExecute()
        }
      }
    )

    return () => {
      unsubFromStudentLiveForm()
      unsubFromTemplateLiveForm()
    }
  }, [studentId, semesterId, templateName, debouncedPushData])

  return null
}
