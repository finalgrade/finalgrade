import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import { STUDENT_SUBJECT_SEMESTER_GRADES_DEFAULTS } from '@repo/api/library/entites/student-subject-semester/grades.js'
import { createStudentSubjectSemesterId } from '@repo/api/library/entites/student-subject-semester/student-subject-semester-id.js'
import { createSchoolYearDisplayName } from '@repo/api/library/services/school-year/helper.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs.js'
import { Dialog } from '@repo/ui/components/dialog/index.js'
import { FormWrapper } from '@repo/ui/components/form-wrapper.js'
import { useSelector } from '@tanstack/react-store'
import { useCallback } from 'react'
import { last } from 'remeda'
import {
  createStudentSubjectSemesterTransaction,
  studentSubjectSemesterCollection,
} from '@/api/db/student-subject-semester.js'
import { useActiveSchoolYear } from '@/api/queries.jsx'
import { useAppForm } from '@/components/forms/form.jsx'
import { Header } from '@/components/header.jsx'
import { createGradeSelectorId } from '../grade-selector-table/student-grade-selector.jsx'
import {
  useSemestersOfSchoolYear,
  useStudentSubjectSemesters,
} from '../hooks.js'
import type { StudentSubjectSemestersFormFields } from './form.js'
import { ExamGradeTable } from './grade-table.jsx'
import { useExamDialog } from './use-dialog.js'

export const ExamDialog = () => {
  const isOpen = useExamDialog((s) => s.isOpen)
  const subjectId = useExamDialog((s) => s.props?.subjectId)
  const highlightedStudentId = useExamDialog((s) => s.props?.studentId)

  const activeSchoolYear = useActiveSchoolYear()

  const lastSemesterIdOfSchoolYear =
    last(activeSchoolYear?.semesters ?? [])?.id || ('' as Semester['id'])

  const semestersOfSchoolYear = useSemestersOfSchoolYear(
    lastSemesterIdOfSchoolYear
  )
  const studentSubjectSemesters = useStudentSubjectSemesters(
    lastSemesterIdOfSchoolYear || null
  )

  const form = useAppForm({
    defaultValues: {
      grades: studentSubjectSemesters.map((g) => ({
        grades: g.grades.exam,
        studentId: g.studentId,
      })),
    } satisfies StudentSubjectSemestersFormFields as StudentSubjectSemestersFormFields,
    onSubmit: async ({ value }) => {
      if (!lastSemesterIdOfSchoolYear || !subjectId) {
        return
      }

      const gradeTx = await createStudentSubjectSemesterTransaction()
        .mutate(() => {
          value.grades.forEach((g) => {
            const studentSubjectSemesterId = createStudentSubjectSemesterId({
              semesterId: lastSemesterIdOfSchoolYear,
              studentId: g.studentId,
              subjectId,
            })

            if (
              studentSubjectSemesterCollection.has(studentSubjectSemesterId)
            ) {
              studentSubjectSemesterCollection.update(
                studentSubjectSemesterId,
                (draft) => {
                  draft.grades.exam = g.grades
                  draft.updatedAt = new Date().toISOString()
                }
              )
            } else {
              studentSubjectSemesterCollection.insert({
                achievementLevel: null,
                grades: {
                  ...STUDENT_SUBJECT_SEMESTER_GRADES_DEFAULTS,
                  exam: g.grades,
                },
                id: studentSubjectSemesterId,
                semesterId: lastSemesterIdOfSchoolYear,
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
    useExamDialog.setState({ isOpen: false, props: {} })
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
                              activeSchoolYear.schoolYearId,
                              semestersOfSchoolYear
                            )}
                          </Breadcrumbs.ItemText>
                        </Breadcrumbs.Item>
                        <Breadcrumbs.Item>
                          <Breadcrumbs.Icon />
                        </Breadcrumbs.Item>
                      </Breadcrumbs.Root>
                      <Header.Title>
                        <Dialog.Title>Abschlussnoten</Dialog.Title>
                        <Dialog.Description className="sr-only">
                          Hier können Sie die Prüfungs- und Abschlussnoten für
                          die Schüler festlegen.
                        </Dialog.Description>
                      </Header.Title>
                    </div>
                  </Header.Items>

                  <Header.Items>
                    <Dialog.Close />
                  </Header.Items>
                </Header.Row>
              </Header.Root>
            </FormWrapper.Header>

            <FormWrapper.Content>
              <ExamGradeTable
                form={form}
                fields={{ grades: 'grades' }}
                lastSemesterId={lastSemesterIdOfSchoolYear}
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
