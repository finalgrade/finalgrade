import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import { ReportGradeTypeSchema } from '@repo/api/library/entites/student-subject-semester/final-grade-type.js'
import { STUDENT_SUBJECT_SEMESTER_GRADES_DEFAULTS } from '@repo/api/library/entites/student-subject-semester/grades.js'
import { createStudentSubjectSemesterId } from '@repo/api/library/entites/student-subject-semester/student-subject-semester-id.js'
import { createSchoolYearDisplayName } from '@repo/api/library/services/school-year/helper.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs.js'
import { Dialog } from '@repo/ui/components/dialog/index.js'
import { FormWrapper } from '@repo/ui/components/form-wrapper.js'
import { useSelector } from '@tanstack/react-store'
import { useCallback } from 'react'
import {
  createStudentSubjectSemesterTransaction,
  studentSubjectSemesterCollection,
} from '@/api/db/student-subject-semester.js'
import { useAppForm } from '@/components/forms/form.jsx'
import { Header } from '@/components/header.jsx'
import { GradeAverage } from '../../grade-average.jsx'
import { GradeSelectorTable } from '../../grade-selector-table/index.jsx'
import { createGradeSelectorId } from '../../grade-selector-table/student-grade-selector.jsx'
import {
  useSelectedCourseSemester,
  useSemestersOfSchoolYear,
  useStudentSubjectSemesters,
} from '../../hooks.js'
import { AutoStudentSubjectSemestersButton } from './auto-final-grades-button.jsx'
import type { StudentSubjectSemestersFormFields } from './form.js'
import { useStudentSubjectSemestersDialog } from './use-dialog.js'

export const SemesterReportGradesDialog = () => {
  const isOpen = useStudentSubjectSemestersDialog((s) => s.isOpen)
  const semesterId = useStudentSubjectSemestersDialog(
    (s) => s.props?.semesterId
  )
  const subjectId = useStudentSubjectSemestersDialog((s) => s.props?.subjectId)
  const highlightedStudentId = useStudentSubjectSemestersDialog(
    (s) => s.props?.studentId
  )

  const semestersOfSchoolYear = useSemestersOfSchoolYear(semesterId)
  const selectedCourseSemester = useSelectedCourseSemester(semesterId)
  const studentSubjectSemesters = useStudentSubjectSemesters(semesterId || null)

  const form = useAppForm({
    defaultValues: {
      grades: studentSubjectSemesters.map((g) => ({
        isNew: false,
        studentId: g.studentId,
        suffix: null,
        type: g.grades.reportGrade.type,
        value: g.grades.reportGrade.value,
      })),
    } satisfies StudentSubjectSemestersFormFields as StudentSubjectSemestersFormFields,
    onSubmit: async ({ value }) => {
      if (!semesterId || !subjectId) {
        return
      }

      const gradeTx = await createStudentSubjectSemesterTransaction()
        .mutate(() => {
          value.grades.forEach((g) => {
            const studentSubjectSemesterId = createStudentSubjectSemesterId({
              semesterId,
              studentId: g.studentId,
              subjectId,
            })

            if (
              studentSubjectSemesterCollection.has(studentSubjectSemesterId)
            ) {
              studentSubjectSemesterCollection.update(
                studentSubjectSemesterId,
                (draft) => {
                  draft.grades.reportGrade = {
                    type: ReportGradeTypeSchema.parse(g.type),
                    value: g.value,
                  }
                  draft.updatedAt = new Date().toISOString()
                }
              )
            } else {
              studentSubjectSemesterCollection.insert({
                achievementLevel: null,
                grades: {
                  ...STUDENT_SUBJECT_SEMESTER_GRADES_DEFAULTS,
                  reportGrade: {
                    type: ReportGradeTypeSchema.parse(g.type),
                    value: g.value,
                  },
                },
                id: studentSubjectSemesterId,
                semesterId,
                studentId: g.studentId,
                subjectId,
                updatedAt: new Date().toISOString(),
              })
            }
          })
        })
        .commit()

      await gradeTx.when('settled')

      form.reset()
    },
  })

  const hasChanges = useSelector(form.store, (s) => !s.isDefaultValue)

  const handleAutoFocus = useCallback(() => {
    if (!highlightedStudentId) {
      return
    }

    const inputId = createGradeSelectorId(highlightedStudentId)

    const element = document.getElementById(inputId)

    if (element) {
      element.focus()
      element.scrollIntoView()
    }
  }, [highlightedStudentId])

  const closeDialog = useCallback(() => {
    useStudentSubjectSemestersDialog.setState({ isOpen: false, props: {} })
    form.reset()
  }, [form])

  return (
    <Dialog.Root
      isOpen={isOpen}
      onOpenChange={(_isOpen) => {
        if (_isOpen === false && hasChanges) {
          showAlertDialog({
            description: 'Möchten Sie die Änderungen wirklich verwerfen?',
            onConfirm: async () => {
              await form.handleSubmit()
              closeDialog()
            },
            onDiscard: () => {
              closeDialog()
            },
            title: 'Änderungen verwerfen?',
          })
          return
        }

        if (_isOpen === false) {
          closeDialog()
        }
      }}
    >
      <Dialog.Overlay>
        <Dialog.Content
          size="full"
          className="w-auto"
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            handleAutoFocus()
          }}
        >
          <FormWrapper.Root className="h-full overflow-hidden">
            <FormWrapper.Header className="space-y-4 p-4">
              <Header.Root>
                <Header.Row>
                  <Header.Items>
                    <div>
                      <Breadcrumbs.Root className="text-gray-500">
                        <Breadcrumbs.Item>
                          <Breadcrumbs.ItemText>
                            {createSchoolYearDisplayName(
                              semestersOfSchoolYear[0]?.schoolYearId,
                              semestersOfSchoolYear.map((s) => ({
                                endsAt: s.endsAt,
                                startsAt: s.startsAt,
                              }))
                            )}
                          </Breadcrumbs.ItemText>
                        </Breadcrumbs.Item>
                        <Breadcrumbs.Item>
                          <Breadcrumbs.Icon />
                          <Breadcrumbs.ItemText>
                            {selectedCourseSemester?.displayName}
                          </Breadcrumbs.ItemText>
                        </Breadcrumbs.Item>
                      </Breadcrumbs.Root>
                      <Dialog.Title asChild>
                        <Header.Title>
                          Endnote{' '}
                          <GradeAverage
                            form={form}
                            fields={{
                              grades: 'grades',
                            }}
                          />
                        </Header.Title>
                      </Dialog.Title>
                      <Dialog.Description className="sr-only">
                        Hier können Sie die Endnoten für die Studierenden
                        festlegen.
                      </Dialog.Description>
                    </div>
                  </Header.Items>

                  <Header.Items>
                    <AutoStudentSubjectSemestersButton
                      form={form}
                      fields={{
                        grades: 'grades',
                      }}
                    />
                    <Dialog.Close />
                  </Header.Items>
                </Header.Row>
              </Header.Root>
            </FormWrapper.Header>

            <FormWrapper.Content>
              <GradeSelectorTable
                form={form}
                fields={{ grades: 'grades' }}
                assessmentId={null}
                semesterId={semesterId || ('' as Semester['id'])}
                mode="studentsubjectsemester"
                assessmentType="default"
              />
            </FormWrapper.Content>
          </FormWrapper.Root>

          <FormWrapper.Footer
            hasChanges={hasChanges}
            onSave={async (close) => {
              await form.handleSubmit()
              if (close) {
                closeDialog()
              }
            }}
            onDiscard={async () => {
              await form.reset()
            }}
          />
        </Dialog.Content>
      </Dialog.Overlay>
    </Dialog.Root>
  )
}
