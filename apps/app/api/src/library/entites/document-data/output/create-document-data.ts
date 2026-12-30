import { getByKey, mergeDefaults } from '@repo/utils'
import { createClassGroupDisplayName } from '#api/library/services/document/helper/classgroup-displayname.js'
import {
  getTemplateOptionConfigsOverrideMap,
  validateOptionOverrideMap,
} from '#api/library/services/document/helper/option-helper.js'
import { shortenHumanFirstName } from '#api/library/services/document/human-name-helper.js'
import { sortStudents } from '#api/library/services/student/helper/sort-students.js'
import type { Assessment } from '../../assessment/assessment.js'
import { ASSESSMENT_TYPE_DISPLAY_NAME_MAP } from '../../assessment/assessment-type.js'
import type { CalculationSetting } from '../../calculation-settings/calculation-settings.js'
import type { ClassGroup } from '../../class-group/class-group.js'
import {
  type ClassGroupSemesterConfig,
  DEFAULT_CLASS_GROUP_SEMESTER_CONFIG,
} from '../../class-group/class-group-semester-config.js'
import type { ClassGroupTeacher } from '../../class-group-teacher/class-group-teacher.js'
import type { CourseConfig } from '../../course-config/course-config.js'
import { createCourseConfigId } from '../../course-config/group-config-id.js'
import type { CurriculumItem } from '../../curriculum-item/curriculum-item.js'
import type { CurriculumItemSemester } from '../../curriculum-item-semester/curriculum-item-semester.js'
import { createCurriculumItemSemesterId } from '../../curriculum-item-semester/curriculum-item-semester-id.js'
import type { Grade } from '../../grade/grade.js'
import { getSemesterOfGradeLevel } from '../../semester/helper/get-by-gradelevel.js'
import type { Semester } from '../../semester/semester.js'
import {
  DEFAULT_SEMESTER_SETTINGS,
  type SemesterSettings,
} from '../../semester/semester-settings.js'
import type { Student } from '../../student/student.js'
import {
  createStudentSemesterId,
  type StudentSemester,
} from '../../student-semester/student-semester.js'
import {
  DEFAULT_STUDENT_SEMESTER_CONFIG,
  type StudentSemesterConfig,
} from '../../student-semester/student-semester-config.js'
import {
  createStudentSubjectAssignmentId,
  type StudentSubjectAssignment,
} from '../../student-subject-assignment/subject-assignment.js'
import type { StudentSubjectSemesterGrades } from '../../student-subject-semester/grades.js'
import type { StudentSubjectSemester } from '../../student-subject-semester/student-subject-semester.js'
import { createStudentSubjectSemesterId } from '../../student-subject-semester/student-subject-semester-id.js'
import type { Subject } from '../../subject/subject.js'
import type { SubjectSemester } from '../../subject-semester/subject-semester.js'
import type { Teacher } from '../../teacher/teacher.js'
import type { TemplateSemester } from '../../template-semester/template-semester.js'
import { DEFAULT_TEMPLATE_SEMESTER_CONFIG } from '../../template-semester/template-semester-config.js'
import type { Template, TemplateRelease } from '../../templates/template.js'
import type { DocumentText } from '../../text-template/document-text.js'
import {
  type MinimalTextTemplate,
  TextTemplateVariantParser,
} from '../../text-template/text-template-variant-parser.js'
import { type DocumentData, DocumentDataSchema } from '../document-data.js'
import { resolveStudentDocumentSemesters } from './resolve-student-document-semesters.js'

export type MinimalSemester = Pick<
  Semester,
  | 'id'
  | 'gradeLevelConfigByTrack'
  | 'displayName'
  | 'startsAt'
  | 'settings'
  | 'endsAt'
  | 'dateOfReportIssue'
  | 'schoolYearId'
> & {
  index: number
}

export type MinimalCurriculumItem = Pick<
  CurriculumItem,
  'id' | 'displayName' | 'description'
>

export type MinimalSubject = Pick<
  Subject,
  'id' | 'curriculumItemId' | 'displayName'
>

export type MinimalStudent = Pick<
  Student,
  | 'id'
  | 'firstName'
  | 'lastName'
  | 'birthDate'
  | 'birthPlace'
  | 'birthCountry'
  | 'nationality'
>

export type MinimalStudentSubjectSemester = Pick<
  StudentSubjectSemester,
  | 'id'
  | 'studentId'
  | 'subjectId'
  | 'semesterId'
  | 'achievementLevel'
  | 'grades'
>

export type MinimalStudentSubjectAssignment = Pick<
  StudentSubjectAssignment,
  | 'id'
  | 'studentId'
  | 'semesterId'
  | 'curriculumItemId'
  | 'subjectId'
  | 'teachingGroupId'
>

export type MinimalStudentSemester = Pick<
  StudentSemester,
  'id' | 'studentId' | 'semesterId' | 'classGroupId' | 'config'
>

export type MinimalAssessment = Pick<
  Assessment,
  | 'id'
  | 'subjectId'
  | 'classGroupId'
  | 'teachingGroupId'
  | 'semesterId'
  | 'displayName'
  | 'type'
>

export type MinimalGrade = Pick<
  Grade,
  'id' | 'assessmentId' | 'studentId' | 'value'
>

export type MinimalCalculationSetting = Pick<
  CalculationSetting,
  'id' | 'displayName' | 'gradeScaleId' | 'config'
>

export type MinimalClassGroup = Pick<
  ClassGroup,
  'id' | 'gradeLevel' | 'index' | 'semesterConfig'
>

export type MinimalTemplateRelease = Pick<
  TemplateRelease,
  | 'stylePresets'
  | 'semesterOptionDefinitions'
  | 'styleOptionDefinitions'
  | 'validFromSemester'
  | 'documentDataVersion'
>

export type MinimalTemplate = Pick<Template, 'name'> & {
  release: MinimalTemplateRelease
}

export type MinimalTemplateSemester = Pick<
  TemplateSemester,
  'templateName' | 'semesterId' | 'config'
>

export type MinimalCurriculumItemSemester = Pick<
  CurriculumItemSemester,
  | 'id'
  | 'curriculumItemId'
  | 'semesterId'
  | 'educationTrack'
  | 'gradeLevel'
  | 'active'
  | 'isMandatory'
  | 'subjectArea'
  | 'category'
  | 'groupingMode'
  | 'reportComment'
>

export type MinimalSubjectSemester = Pick<
  SubjectSemester,
  | 'id'
  | 'curriculumItemId'
  | 'subjectId'
  | 'semesterId'
  | 'educationTrack'
  | 'gradeLevel'
  | 'bilingual'
  | 'active'
  | 'calculationSettingsId'
  | 'reportComment'
>

export type MinimalCourseConfig = Pick<
  CourseConfig,
  | 'id'
  | 'subjectId'
  | 'schoolYearId'
  | 'classGroupId'
  | 'teachingGroupId'
  | 'settings'
>

type GradeLevelSubject = {
  curriculumItemId: MinimalCurriculumItem['id']
  subject: MinimalSubject
  subjectSemester: MinimalSubjectSemester
  curriculumItemSemester: MinimalCurriculumItemSemester
}

type StudentCurriculumItem = {
  curriculumItem: MinimalCurriculumItem
  subject: GradeLevelSubject | null
}

type MinimalTeacher = Pick<
  Teacher,
  'id' | 'firstName' | 'lastName' | 'salutation'
>

type MinimalClassGroupTeacher = Pick<
  ClassGroupTeacher,
  'id' | 'teacherId' | 'semesterId' | 'classGroupId'
>

export const getClassGroupsDocumentData = ({
  calculationSettings,
  classGroups,
  subjects,
  curriculumItemSemesters,
  subjectSemesters,
  semesters,
  students,
  studentSubjectSemesters,
  courseConfigs,
  curriculumItems,
  studentSubjectAssignments,
  studentSemesters,
  classGroupTeachers,
  teachers,
  template,
  textTemplates,
  assessments,
  grades,
  activeSemesterId,
  templateSemesters,
}: {
  semesters: MinimalSemester[]
  students: MinimalStudent[]
  teachers: MinimalTeacher[]
  classGroups: MinimalClassGroup[]
  classGroupTeachers: MinimalClassGroupTeacher[]
  subjects: MinimalSubject[]
  curriculumItems: MinimalCurriculumItem[]
  curriculumItemSemesters: MinimalCurriculumItemSemester[]
  subjectSemesters: MinimalSubjectSemester[]
  courseConfigs: MinimalCourseConfig[]
  template: MinimalTemplate
  templateSemesters: MinimalTemplateSemester[]
  textTemplates: MinimalTextTemplate[]
  calculationSettings: MinimalCalculationSetting[]
  studentSubjectSemesters: MinimalStudentSubjectSemester[]
  studentSemesters: MinimalStudentSemester[]
  assessments: MinimalAssessment[]
  grades: MinimalGrade[]
  studentSubjectAssignments: MinimalStudentSubjectAssignment[]
  activeSemesterId: Semester['id']
}): DocumentData[] => {
  if (semesters.length === 0) {
    return []
  }

  const activeSemester = semesters.find((s) => s.id === activeSemesterId)

  const semesterSettings: SemesterSettings = {
    ...DEFAULT_SEMESTER_SETTINGS,
    ...activeSemester?.settings,
  }

  const calculationSettingsMap = new Map<
    MinimalCalculationSetting['id'],
    MinimalCalculationSetting
  >()

  calculationSettings.forEach((calculationSetting) => {
    calculationSettingsMap.set(calculationSetting.id, calculationSetting)
  })

  const studentSubjectSemesterMap = new Map<
    MinimalStudentSubjectSemester['id'],
    MinimalStudentSubjectSemester
  >()

  studentSubjectSemesters.forEach((studentSubjectSemester) => {
    studentSubjectSemesterMap.set(
      studentSubjectSemester.id,
      studentSubjectSemester
    )
  })

  const gradesByAssessmentIdMap = new Map<
    MinimalAssessment['id'],
    MinimalGrade[]
  >()

  grades.forEach((grade) => {
    if (!gradesByAssessmentIdMap.has(grade.assessmentId)) {
      gradesByAssessmentIdMap.set(grade.assessmentId, [])
    }

    gradesByAssessmentIdMap.get(grade.assessmentId)?.push(grade)
  })

  const assessmentsBySubjectIdMap = new Map<string, MinimalAssessment[]>() // semesterId + subjectId --> Assessment[]

  assessments.forEach((assessment) => {
    const key = `${assessment.semesterId}-${assessment.subjectId}`
    if (!assessmentsBySubjectIdMap.has(key)) {
      assessmentsBySubjectIdMap.set(key, [])
    }

    assessmentsBySubjectIdMap.get(key)?.push(assessment)
  })

  const textTemplateVariantParser = new TextTemplateVariantParser(textTemplates)

  const subjectsMap = new Map(subjects.map((subject) => [subject.id, subject]))

  const subjectSemestersByParentIdMap = new Map<
    string,
    MinimalSubjectSemester[]
  >()

  subjectSemesters.forEach((subjectSemester) => {
    subjectSemestersByParentIdMap
      .getOrInsert(
        createCurriculumItemSemesterId({
          curriculumItemId: subjectSemester.curriculumItemId,
          educationTrack: subjectSemester.educationTrack,
          gradeLevel: subjectSemester.gradeLevel,
          semesterId: subjectSemester.semesterId,
        }),
        []
      )
      .push(subjectSemester)
  })

  const studentSemesterMap = new Map(studentSemesters.map((ss) => [ss.id, ss]))

  const teachersMap = new Map(teachers.map((t) => [t.id, t]))
  const classGroupTeachersByClassGroupId = new Map<
    ClassGroup['id'],
    MinimalTeacher[]
  >()

  classGroupTeachers.forEach((classGroupTeacher) => {
    const teacher = teachersMap.get(classGroupTeacher.teacherId)

    if (!teacher) {
      return
    }

    const currentClassGroupTeachers =
      classGroupTeachersByClassGroupId.getOrInsert(
        classGroupTeacher.classGroupId,
        []
      )

    // ensure unique teachers for each classGroup
    if (currentClassGroupTeachers.some((t) => t.id === teacher.id)) {
      return
    }

    currentClassGroupTeachers.push(teacher)
  })

  const courseConfigsMap = new Map(courseConfigs.map((gss) => [gss.id, gss]))

  const studentSubjectAssignmentsMap = new Map(
    studentSubjectAssignments.map((ssa) => [ssa.id, ssa])
  )

  const curriculumItemsMap = new Map(curriculumItems.map((ci) => [ci.id, ci]))

  // semesterId-gradeLevel --> Map<curriculumItemId, GradeLevelSubject[]>
  const curriculumItemsBySemesterIdAndGradeLevel = new Map<
    string,
    Map<CurriculumItem['id'], GradeLevelSubject[]>
  >()

  const semesterIds = new Set(semesters.map((semester) => semester.id))

  curriculumItemSemesters.forEach((curriculumItemSemester) => {
    if (
      !curriculumItemSemester.active ||
      !semesterIds.has(curriculumItemSemester.semesterId)
    ) {
      return
    }

    const itemSubjectSemesters =
      subjectSemestersByParentIdMap.get(
        createCurriculumItemSemesterId(curriculumItemSemester)
      ) ?? []

    itemSubjectSemesters.forEach((subjectSemester) => {
      const subject = subjectsMap.get(subjectSemester.subjectId)

      // the subject does not exist in this year
      if (!subject || !subjectSemester.active) {
        return
      }

      curriculumItemsBySemesterIdAndGradeLevel
        .getOrInsert(
          `${curriculumItemSemester.semesterId}-${curriculumItemSemester.gradeLevel}`,
          new Map<CurriculumItem['id'], GradeLevelSubject[]>()
        )
        .getOrInsert(curriculumItemSemester.curriculumItemId, [])
        .push({
          curriculumItemId: curriculumItemSemester.curriculumItemId,
          curriculumItemSemester,
          subject,
          subjectSemester,
        })
    })
  })

  // studentId + subjectId --> reportGrade
  const dominantReportGradeMap = new Map<
    string,
    StudentSubjectSemesterGrades['reportGrade']
  >()

  const classGroupsById = new Map(
    classGroups.map((classGroup) => [classGroup.id, classGroup])
  )

  const studentDocumentSemesterMap = resolveStudentDocumentSemesters({
    activeSemesterId,
    classGroups,
    semesters,
    studentSemesters,
  })

  const rawDocumentData = students.sort(sortStudents).map((student) => {
    const studentFirstNameShort = shortenHumanFirstName(student.firstName)

    const resolvedSemesters = (
      studentDocumentSemesterMap.get(student.id) ?? []
    ).flatMap(({ semester, classGroupId, gradeLevel }) => {
      const classGroup = classGroupsById.get(classGroupId)

      return classGroup ? [{ classGroup, gradeLevel, semester }] : []
    })

    const semesterData = resolvedSemesters.map(
      ({ semester, classGroup, gradeLevel }) => {
        const studentSemesterId = createStudentSemesterId({
          semesterId: semester.id,
          studentId: student.id,
        })

        const gradeLevelCurriculumItemMap =
          curriculumItemsBySemesterIdAndGradeLevel.get(
            `${semester.id}-${gradeLevel}`
          ) ?? new Map<CurriculumItem['id'], GradeLevelSubject[]>()

        const studentSemester = studentSemesterMap.get(studentSemesterId)

        const studentSemesterConfig: StudentSemesterConfig =
          studentSemester?.config || DEFAULT_STUDENT_SEMESTER_CONFIG

        const semesterExcused = studentSemesterConfig.absenceExcused || 0
        const semesterUnexcused = studentSemesterConfig.absenceUnexcused || 0

        const studentCurriculumItems: StudentCurriculumItem[] = Array.from(
          gradeLevelCurriculumItemMap.entries()
        ).flatMap(([curriculumItemId, curriculumItemSubjects]) => {
          const studentSubjectAssignment = studentSubjectAssignmentsMap.get(
            createStudentSubjectAssignmentId({
              curriculumItemId,
              semesterId: semester.id,
              studentId: student.id,
            })
          )

          const curriculumItemSubject =
            curriculumItemSubjects.find((s) => {
              // the student only takes subjects of their own education track
              if (
                s.curriculumItemSemester.educationTrack !==
                studentSemesterConfig.educationTrack
              ) {
                return false
              }

              if (s.curriculumItemSemester.groupingMode === 'group') {
                // we have to check if the student is assigned to this subject in this semester
                return studentSubjectAssignment?.subjectId === s.subject.id
              }

              // if the grouping mode is classGroup, we just take the first subject
              return s
            }) || null

          const curriculumItem = curriculumItemsMap.get(curriculumItemId)

          if (!curriculumItem) {
            return []
          }

          return {
            curriculumItem,
            subject: curriculumItemSubject,
          } as StudentCurriculumItem
        })

        const performanceComments: string[] = []

        const classGroupSemesterConfig: ClassGroupSemesterConfig =
          mergeDefaults(
            DEFAULT_CLASS_GROUP_SEMESTER_CONFIG,
            classGroup.semesterConfig[semester.id]
          )

        studentCurriculumItems.forEach(({ subject }) => {
          if (subject?.curriculumItemSemester.reportComment) {
            performanceComments.push(
              subject.curriculumItemSemester.reportComment
            )
          }

          if (subject?.subjectSemester.reportComment) {
            performanceComments.push(subject.subjectSemester.reportComment)
          }
        })

        const semesterOfGradeLevel = getSemesterOfGradeLevel({
          educationTrack: studentSemesterConfig.educationTrack,
          gradeLevel,
          semester,
        })

        const semesterOptions =
          getByKey(
            studentSemesterConfig.templateSemesterOptionsOverrideMap,
            template.name
          ) || {}

        const parsedSemesterOptions = validateOptionOverrideMap(
          semesterOptions,
          template.release.semesterOptionDefinitions
        )

        const semesterClassGroupTeachers =
          classGroupTeachersByClassGroupId.get(classGroup.id) || []

        return {
          absence: {
            semesterExcused,
            semesterUnexcused,
          },
          classGroup: {
            classGroupTeachers: semesterClassGroupTeachers.map((teacher) => ({
              firstName: teacher.firstName,
              id: teacher.id,
              lastName: teacher.lastName,
              salutation: teacher.salutation,
            })),
            comments: {
              performance: {
                additionalComment: [
                  ...performanceComments,
                  classGroupSemesterConfig.comments.performance
                    .additionalComment,
                ].join(' ') as DocumentText,
                selectedTemplates:
                  classGroupSemesterConfig.comments.performance.selectedTemplates.map(
                    (t) =>
                      textTemplateVariantParser.getContent(
                        t.templateId,
                        t.variantIds
                      )
                  ),
              },
              student: {
                additionalComment:
                  classGroupSemesterConfig.comments.student.additionalComment,
                selectedTemplates:
                  classGroupSemesterConfig.comments.student.selectedTemplates.map(
                    (t) =>
                      textTemplateVariantParser.getContent(
                        t.templateId,
                        t.variantIds
                      )
                  ),
              },
            },
            displayName: createClassGroupDisplayName({
              gradeLevel,
              index: classGroup.index,
            }),
            gradeLevel,
            id: classGroup.id,
            index: classGroup.index,
            selectedStylePreset: classGroupSemesterConfig.stylePreset,
            semesterOptions: {},
          },
          comments: {
            performance: {
              additionalComment:
                studentSemesterConfig.comments.performance.additionalComment,
              selectedTemplates:
                studentSemesterConfig.comments.performance.selectedTemplates.map(
                  (t) =>
                    textTemplateVariantParser.getContent(
                      t.templateId,
                      t.variantIds
                    )
                ),
            },
            student: {
              additionalComment:
                studentSemesterConfig.comments.student.additionalComment,
              selectedTemplates:
                studentSemesterConfig.comments.student.selectedTemplates.map(
                  (t) =>
                    textTemplateVariantParser.getContent(
                      t.templateId,
                      t.variantIds
                    )
                ),
            },
          },
          curriculumItems: studentCurriculumItems.map(
            ({ subject, curriculumItem }) => {
              const subjectId = subject?.subject.id || ('' as Subject['id'])

              const studentSubjectAssignment = studentSubjectAssignmentsMap.get(
                createStudentSubjectAssignmentId({
                  curriculumItemId: curriculumItem.id,
                  semesterId: semester.id,
                  studentId: student.id,
                })
              )

              const studentSubjectSemester = studentSubjectSemesterMap.get(
                createStudentSubjectSemesterId({
                  semesterId: semester.id,
                  studentId: student.id,
                  subjectId,
                })
              )

              const groupId =
                subject?.curriculumItemSemester.groupingMode === 'group'
                  ? studentSubjectAssignment?.teachingGroupId || null
                  : classGroup.id

              const courseConfigId = createCourseConfigId({
                groupId: groupId || ('' as ClassGroup['id']),
                schoolYearId: semester.schoolYearId,
                subjectId,
                type:
                  subject?.curriculumItemSemester.groupingMode === 'group'
                    ? 'teachingGroup'
                    : 'classGroup',
              })

              const courseConfig = courseConfigsMap.get(courseConfigId)

              const assessmentsOfThisSubjectConfig =
                assessmentsBySubjectIdMap.get(
                  `${semester.id}-${subjectId}` || ''
                ) || []

              const isCancelled = courseConfig?.settings.cancelled || false
              const isEpochal = !!courseConfig?.settings.epochalSemesterId
              const isEpochalActive =
                courseConfig?.settings.epochalSemesterId === semester.id

              const subjectSemesterDescription =
                getByKey(
                  courseConfig?.settings.semesterDescriptions,
                  semester.id
                ) || ''

              const semesterReportGrade: StudentSubjectSemesterGrades['reportGrade'] =
                // ensure empty reportGrade on cancelled courses
                isCancelled
                  ? {
                      type: 'REGULAR',
                      value: '',
                    }
                  : studentSubjectSemester?.grades.reportGrade || {
                      type: 'REGULAR',
                      value: '',
                    }

              if (isEpochalActive) {
                dominantReportGradeMap.set(`${student.id}-${subjectId}`, {
                  ...semesterReportGrade,
                })
              }

              const reportGrade: StudentSubjectSemesterGrades['reportGrade'] =
                isEpochal
                  ? dominantReportGradeMap.get(`${student.id}-${subjectId}`) ||
                    semesterReportGrade
                  : semesterReportGrade

              return {
                category: subject?.curriculumItemSemester.category || 'minor',
                description: curriculumItem.description,
                displayName: curriculumItem.displayName,
                id: curriculumItem.id,
                isMandatory:
                  subject?.curriculumItemSemester.isMandatory ?? true,
                subject:
                  !subject || !groupId
                    ? null
                    : ({
                        achievementLevel: courseConfig?.settings
                          .enabledAchievementLevel
                          ? studentSubjectSemester?.achievementLevel || null
                          : null,
                        assessments: assessmentsOfThisSubjectConfig.map(
                          (assessment) => {
                            const gradesForAssessment =
                              gradesByAssessmentIdMap.get(assessment.id) || []

                            const calculationSetting =
                              calculationSettingsMap.get(
                                subject.subjectSemester.calculationSettingsId ||
                                  ('' as CalculationSetting['id'])
                              )

                            const calculationSettingConfig =
                              calculationSetting?.config

                            const categoryDisplayName = calculationSettingConfig
                              ? getByKey(
                                  calculationSettingConfig.categories,
                                  assessment.type
                                )?.displayName ||
                                ASSESSMENT_TYPE_DISPLAY_NAME_MAP[
                                  assessment.type
                                ]
                              : 'unbekannte Kategorie'

                            const assessmentGrade = gradesForAssessment.find(
                              (g) => g.studentId === student.id
                            )

                            return {
                              categoryDisplayName,
                              displayName: assessment.displayName,
                              grade: assessmentGrade?.value || null,
                              id: assessment.id,
                            }
                          }
                        ),
                        bilingual: subject.subjectSemester.bilingual,
                        description: subjectSemesterDescription,
                        displayName: subject.subject.displayName,
                        enabledAchievementLevel:
                          courseConfig?.settings.enabledAchievementLevel ||
                          false,
                        id: subject.subject.id,
                        isCancelled,
                        isEpochal,
                        isEpochalActive,
                        reportGrade: {
                          ...reportGrade,
                        },
                      } satisfies DocumentData['semesters'][number]['curriculumItems'][number]['subject']),
                subjectArea:
                  subject?.curriculumItemSemester.subjectArea || 'NONE',
              }
            }
          ),
          dateOfConferenceDecision:
            classGroupSemesterConfig.dateOfConferenceDecision,
          dateOfReportIssue:
            studentSemesterConfig.dateOfReportIssue ||
            semesterOfGradeLevel.dateOfReportIssue,
          educationTrack: studentSemesterConfig.educationTrack,
          excludedStudentSubjectSemesters:
            studentSemesterConfig.excludedStudentSubjectSemesters,
          hasPromotionRisk: studentSemesterConfig.hasPromotionRisk,
          isPromoted: studentSemesterConfig.isPromoted,
          narrativeEvaluation: studentSemesterConfig.narrativeEvaluation,
          school: {
            abiturExamCommitteeChair:
              semesterSettings.abitur_examCommitteeChair,
            address: {
              city: semesterSettings.school_address_city,
              country: semesterSettings.school_address_country,
              postalCode: semesterSettings.school_address_postalCode,
              state: semesterSettings.school_address_state,
              street: semesterSettings.school_address_street,
            },
            displayName: semesterSettings.school_displayName,
            educationTracks: semesterSettings.educationTracks,
            principale: {
              displayName: semesterSettings.school_principal_displayName,
              salutation: semesterSettings.school_principal_salutation,
            },
            sec2Coordinator: {
              displayName: semesterSettings.school_sec2Coordinator_displayName,
              salutation: semesterSettings.school_sec2Coordinator_salutation,
            },
          },
          semester: {
            displayName: semesterOfGradeLevel.displayName,
            endDate: semesterOfGradeLevel.endsAt,
            id: semesterOfGradeLevel.id,
            index: semester.index,
            schoolYearId: semester.schoolYearId,
            startDate: semesterOfGradeLevel.startsAt,
          },
          semesterOptions: parsedSemesterOptions,
        } satisfies DocumentData['semesters'][number]
      }
    )

    const templateSemesterConfig =
      templateSemesters.find(
        (ts) =>
          ts.semesterId === activeSemesterId &&
          ts.templateName === template.name
      )?.config || DEFAULT_TEMPLATE_SEMESTER_CONFIG

    const semesterOptionOverrides = getTemplateOptionConfigsOverrideMap(
      templateSemesterConfig.semesterOptionConfigs
    )

    const parsedSemesterOptionOverrides = validateOptionOverrideMap(
      semesterOptionOverrides,
      template.release.semesterOptionDefinitions
    )

    const parsedStyleOptionOverrides = validateOptionOverrideMap(
      templateSemesterConfig.styleOptionConfigs,
      template.release.styleOptionDefinitions
    )

    const templateStylePresets: DocumentData['template']['presets'] = {}

    template.release.stylePresets.forEach((preset) => {
      templateStylePresets[preset.name] = {
        styleOptions: preset.styleOptions,
      }
    })

    templateSemesterConfig.customPresets.forEach((preset) => {
      const parsedPresetStyleOptionOverrides = validateOptionOverrideMap(
        preset.styleOptionValueMap,
        template.release.styleOptionDefinitions
      )

      templateStylePresets[preset.id] = {
        styleOptions: parsedPresetStyleOptionOverrides,
      }
    })

    return {
      activeSemesterId,
      semesters: semesterData,
      student: {
        birthCountry: student.birthCountry,
        birthDate: student.birthDate,
        birthPlace: student.birthPlace || '',
        firstName: student.firstName,
        firstNameShort: studentFirstNameShort,
        id: student.id,
        lastName: student.lastName,
        nationality: student.nationality,
      },
      template: {
        name: template.name,
        overrides: {
          defaultPresetsByGradeLevel:
            templateSemesterConfig.defaultPresetsByGradeLevel,
          semesterOptions: parsedSemesterOptionOverrides,
          styleOptions: parsedStyleOptionOverrides,
        },
        presets: templateStylePresets,
        semesterOptionDefinitions: template.release.semesterOptionDefinitions,
        styleOptionDefinitions: template.release.styleOptionDefinitions,
      },
    } satisfies DocumentData
  })

  const result = DocumentDataSchema.array().safeParse(rawDocumentData)
  if (!result.success) {
    console.error('Failed to parse document data', result.error)
    throw new Error('Failed to parse document data')
  }
  return result.data
}
