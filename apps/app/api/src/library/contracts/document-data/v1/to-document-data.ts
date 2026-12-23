import { COUNTRIES, getByKey } from '@repo/utils'
import { SUBJECT_AREAS } from '#api/library/entites/curriculum-item-semester/subject-area.js'
import type { Semester } from '#api/library/entites/semester/semester.js'
import { GERMAN_STATE_DISPLAY_NAME_MAP } from '#api/library/entites/settings/german-states.js'
import { createStudentSubjectSemesterId } from '#api/library/entites/student-subject-semester/student-subject-semester-id.js'
import {
  type DocumentText,
  type DocumentTextInput,
  renderDocumentText,
} from '#api/library/entites/text-template/document-text.js'
import type { IsoDate } from '#api/library/helper/schema.js'
import { getFontSlotsFromTemplateOptions } from '#api/library/services/document/helper/font.js'
import { resolveSemesterOptions } from '#api/library/services/document/helper/resolve-semester-options.js'
import { resolveStyleOptions } from '#api/library/services/document/helper/resolve-style-options.js'
import { getPersistentTemplateOptionsPerSemester } from '#api/library/services/student-semester/helper/parse-template-options.js'
import type { DocumentData } from '../../../entites/document-data/document-data.js'
import type { DocumentDataVersionOptions } from '../../../entites/document-data/output/types.js'
import type { DocumentDataV1, SemesterDataV1 } from './document-data-schema.js'
import {
  getDefaultTemplateOptionValues,
  prepareOptionValues,
} from './helper.js'

type CreateCommentResult = Map<
  Semester['id'],
  {
    student: string
    performance: string
  }
>

const createDate = (dateString: string | null): IsoDate | null => {
  if (dateString === null || Number.isNaN(Date.parse(dateString))) {
    return null
  }

  const date = new Date(dateString)

  return date.toISOString() as IsoDate
}

const createComments = (documentData: DocumentData): CreateCommentResult => {
  const resultMap: CreateCommentResult = new Map()

  documentData.semesters.forEach((semester) => {
    const studentDocumentTexts: DocumentText[] = []

    semester.classGroup?.comments.student.selectedTemplates.forEach((c) => {
      studentDocumentTexts.push(c)
    })

    if (semester.classGroup?.comments.student) {
      studentDocumentTexts.push(
        semester.classGroup.comments.student.additionalComment
      )
    }

    semester.comments.student.selectedTemplates.forEach((c) => {
      studentDocumentTexts.push(c)
    })
    studentDocumentTexts.push(semester.comments.student.additionalComment)

    const performanceDocumentTexts: DocumentText[] = []

    semester.classGroup?.comments.performance.selectedTemplates.forEach((c) => {
      performanceDocumentTexts.push(c)
    })

    if (semester.classGroup?.comments.performance.additionalComment) {
      performanceDocumentTexts.push(
        semester.classGroup?.comments.performance.additionalComment
      )
    }

    semester.comments.performance.selectedTemplates.forEach((c) => {
      performanceDocumentTexts.push(c)
    })
    performanceDocumentTexts.push(
      semester.comments.performance.additionalComment
    )

    const documentTextInput: DocumentTextInput = {
      student: {
        firstName: documentData.student.firstName,
        firstNameShort: documentData.student.firstNameShort,
        gradeLevel: semester.classGroup?.gradeLevel || null,
        lastName: documentData.student.lastName,
      },
      year: new Date(semester.semester.endDate).getFullYear(),
    }

    const studentCommentString = renderDocumentText(
      studentDocumentTexts.join(' ') as DocumentText,
      documentTextInput
    )

    const performanceCommentString = renderDocumentText(
      performanceDocumentTexts.join(' ') as DocumentText,
      documentTextInput
    )

    resultMap.set(semester.semester.id, {
      performance: performanceCommentString,
      student: studentCommentString,
    })
  })

  return resultMap
}

export const toDocumentDataV1 = (
  documentData: DocumentData,
  options: DocumentDataVersionOptions
): DocumentDataV1 => {
  const birthDate = createDate(documentData.student.birthDate)
  const birthCountry = {
    code: documentData.student.birthCountry,
    displayName:
      getByKey(COUNTRIES, documentData.student.birthCountry || '') || '',
  }

  const nationality = {
    code: documentData.student.nationality,
    displayName:
      getByKey(COUNTRIES, documentData.student.nationality || '') || '',
  }

  const semestersBySchoolYear = new Map<number, DocumentData['semesters']>()

  documentData.semesters.forEach((semester) => {
    const yearId = semester.semester.schoolYearId
    const list = semestersBySchoolYear.get(yearId) || []
    list.push(semester)
    semestersBySchoolYear.set(yearId, list)
  })

  // in-place sort ensures cumulative absence is calculated in chronological order
  semestersBySchoolYear.forEach((sems) => {
    sems.sort(
      (a, b) =>
        new Date(a.semester.endDate).getTime() -
        new Date(b.semester.endDate).getTime()
    )
  })

  const cumulativeAbsence = new Map<
    string,
    {
      excused: number | null
      unexcused: number | null
      total: number | null
    }
  >()

  const defaultStyleOptions = getDefaultTemplateOptionValues({
    optionDefinitions: documentData.template.styleOptionDefinitions,
  })

  const defaultSemesterOptions = getDefaultTemplateOptionValues({
    optionDefinitions: documentData.template.semesterOptionDefinitions,
  })

  semestersBySchoolYear.forEach((schoolYearSemesters) => {
    let cumExcused: number | null = null
    let cumUnexcused: number | null = null

    schoolYearSemesters.forEach((semester) => {
      if (semester.absence.semesterExcused !== null) {
        cumExcused = (cumExcused ?? 0) + semester.absence.semesterExcused
      }
      if (semester.absence.semesterUnexcused !== null) {
        cumUnexcused = (cumUnexcused ?? 0) + semester.absence.semesterUnexcused
      }

      const total =
        cumExcused !== null || cumUnexcused !== null
          ? (cumExcused ?? 0) + (cumUnexcused ?? 0)
          : null

      cumulativeAbsence.set(semester.semester.id, {
        excused: cumExcused,
        total,
        unexcused: cumUnexcused,
      })
    })
  })

  const commentsPerSemesterMap = createComments(documentData)

  const persistedTemplateOptionOverrides =
    getPersistentTemplateOptionsPerSemester({
      semesters: documentData.semesters.map((s) => ({
        endsAt: s.semester.endDate,
        id: s.semester.id,
        startsAt: s.semester.startDate,
      })),
      studentSemesterTemplateOverrides: documentData.semesters.map((s) => ({
        semesterId: s.semester.id,
        studentId: documentData.student.id,
        templateOptionValueOverrides: s.semesterOptions,
      })),
      templateRelease: documentData.template,
    })

  const semesters: SemesterDataV1[] = documentData.semesters.map((semester) => {
    const cumAbsence = cumulativeAbsence.get(semester.semester.id)
    const totalExcused = cumAbsence?.excused ?? null
    const totalUnexcused = cumAbsence?.unexcused ?? null
    const totalAll = cumAbsence?.total ?? null

    const semesterComments = commentsPerSemesterMap.get(semester.semester.id)

    const schoolYearId = semester.semester.schoolYearId
    const schoolYearDisplayName = `${schoolYearId}/${schoolYearId + 1}`

    const semesterOptions = resolveSemesterOptions({
      defaultOptionValues: defaultSemesterOptions,
      persistedSemesterOptionOverrides:
        persistedTemplateOptionOverrides.get(semester.semester.id) || {},
      studentOptionValueOverrides: semester.semesterOptions,
      templateDefaultsOverrides:
        documentData.template.overrides.semesterOptions,
    })

    const preparedSemesterOptions = prepareOptionValues({
      optionDefinitions: documentData.template.semesterOptionDefinitions,
      optionValueMap: semesterOptions.final,
      origin: options.origin,
      studentId: documentData.student.id,
      subjects: options.subjects,
      uploads: options.uploads,
    })

    const selectedStylePresetByGradeLevel =
      getByKey(
        documentData.template.presets,
        documentData.template.overrides.defaultPresetsByGradeLevel?.[
          semester.classGroup?.gradeLevel || ''
        ]
      ) || null

    const selectedStylePresetByClassGroup =
      getByKey(
        documentData.template.presets,
        semester.classGroup?.selectedStylePreset || ''
      ) || null

    const styleOptions = resolveStyleOptions({
      classgroupStylePresetOverride:
        selectedStylePresetByClassGroup?.styleOptions || {},
      defaultOptionValues: defaultStyleOptions,
      gradeLevelStylePresetOverrides:
        selectedStylePresetByGradeLevel?.styleOptions || {},
      templateDefaultsOverrides: documentData.template.overrides.styleOptions,
    })

    const preparedStyleOptions = prepareOptionValues({
      optionDefinitions: documentData.template.styleOptionDefinitions,
      optionValueMap: styleOptions.final,
      origin: options.origin,
      studentId: documentData.student.id,
      subjects: options.subjects,
      uploads: options.uploads,
    })

    const fontSlotMap = getFontSlotsFromTemplateOptions({
      optionDefinitions: documentData.template.styleOptionDefinitions,
      optionValueMap: styleOptions.final,
      studentId: documentData.student.id,
    })

    const fontSlots = [...fontSlotMap.entries()].map(
      ([fontId, fontVarNames]) => ({
        fontId,
        fontVarNames: [...fontVarNames],
      })
    )

    return {
      ...semester,
      absence: {
        ...semester.absence,
        total: totalAll,
        totalExcused,
        totalUnexcused,
      },
      comments: {
        performance: semesterComments?.performance || '',
        student: semesterComments?.student || '',
      },
      curriculumItems: semester.curriculumItems.map((item) => ({
        ...item,
        subject: !item.subject
          ? null
          : {
              ...item.subject,
              reportGrade: {
                ...item.subject.reportGrade,
                excluded: semester.excludedStudentSubjectSemesters.includes(
                  createStudentSubjectSemesterId({
                    semesterId: semester.semester.id,
                    studentId: documentData.student.id,
                    subjectId: item.subject.id,
                  })
                ),
              },
            },
        subjectArea: {
          displayName: getByKey(SUBJECT_AREAS, item.subjectArea) || '',
          name: item.subjectArea,
        },
      })),
      dateOfClassConferenceDecision: createDate(
        semester.dateOfConferenceDecision
      ),
      dateOfIssue: createDate(semester.dateOfReportIssue),
      excludedStudentSubjectSemesters: semester.excludedStudentSubjectSemesters,
      fontSlots,
      school: {
        ...semester.school,
        address: {
          ...semester.school.address,
          stateDisplayName:
            GERMAN_STATE_DISPLAY_NAME_MAP[semester.school.address.state] || '',
        },
      },
      semester: {
        ...semester.semester,
        endDate: semester.semester.endDate,
        schoolYearDisplayName,
        startDate: semester.semester.startDate,
      },
      semesterOptions: preparedSemesterOptions,
      styleOptions: preparedStyleOptions,
    } satisfies SemesterDataV1
  })

  const activeSemester =
    semesters.find((s) => s.semester.id === documentData.activeSemesterId) ||
    null

  // todo DocumentDataV1Schema.parse(
  return {
    ...documentData,
    activeSemester,
    semesters,
    student: {
      ...documentData.student,
      birthCountry,
      birthDate,
      nationality,
    },
    version: 'v1',
  } satisfies DocumentDataV1
}
