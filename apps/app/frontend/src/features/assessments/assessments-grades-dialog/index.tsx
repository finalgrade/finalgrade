import type { Assessment } from '@repo/api/library/entites/assessment/assessment.js'
import { createGradeId } from '@repo/api/library/entites/grade/grade-id.js'
import type { GradeValue } from '@repo/api/library/entites/grade/grade-value.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import { createSchoolYearDisplayName } from '@repo/api/library/services/school-year/helper.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs.js'
import { Dialog } from '@repo/ui/components/dialog/index.js'
import { FormWrapper } from '@repo/ui/components/form-wrapper.js'
import { SelectField } from '@repo/ui/components/forms/fields/select.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { useSelector } from '@tanstack/react-store'
import { useCallback } from 'react'
import { PiTrash } from 'react-icons/pi'
import { assessmentCollection } from '@/api/db/assessment.js'
import { createGradeTransaction, gradeCollection } from '@/api/db/grade.js'
import { semesterCollection } from '@/api/db/semester.js'
import { subjectCollection } from '@/api/db/subjects.js'
import { useAppForm } from '@/components/forms/form.jsx'
import { Header } from '@/components/header.jsx'
import { GradeAverage } from '../grade-average.jsx'
import type { GradeTableGrade } from '../grade-selector-table/form.js'
import { GradeSelectorTable } from '../grade-selector-table/index.jsx'
import { createGradeSelectorId } from '../grade-selector-table/student-grade-selector.jsx'
import {
  useCalculationConfigByGradeLevelAndEducationTrack,
  useGradesOfAssessment,
} from '../hooks.js'
import type { AssessmentsGradesFormFields } from './form.js'
import { useAssessmentGradesDialog } from './use-assessment-dialog.js'

export const AssessmentGradesDialog = () => {
  const isOpen = useAssessmentGradesDialog((s) => s.isOpen)
  const assessmentId = useAssessmentGradesDialog((s) => s.props?.assessmentId)
  const highlightedStudentId = useAssessmentGradesDialog(
    (s) => s.props?.studentId
  )

  const { data: assessmentDetail } = useLiveQuery({
    query: (q) => {
      if (!assessmentId) {
        return null
      }

      return q
        .from({
          assessment: assessmentCollection,
        })
        .innerJoin(
          {
            subject: subjectCollection,
          },
          ({ subject, assessment }) => eq(subject.id, assessment.subjectId)
        )
        .where(({ assessment }) => eq(assessment.id, assessmentId))
        .findOne()
    },
  })

  const assessmentSchoolYearId = assessmentDetail?.assessment.schoolYearId

  const { data: assessmentSchoolYearSemesters = [] } = useLiveQuery({
    query: (q) => {
      if (!assessmentSchoolYearId) {
        return undefined
      }

      return q
        .from({
          a: semesterCollection,
        })
        .where(({ a }) => eq(a.schoolYearId, assessmentSchoolYearId))
    },
  })

  const { data: grades = [] } = useGradesOfAssessment(assessmentId || null)

  const form = useAppForm({
    defaultValues: {
      displayName: assessmentDetail?.assessment.displayName || '',
      grades: grades.map((g) => {
        if (g.value.type === 'REGULAR') {
          return {
            isNew: false,
            studentId: g.studentId,
            suffix: g.value.suffix,
            type: 'REGULAR',
            value: g.value.value,
          } satisfies GradeTableGrade
        }

        if (
          g.value.type === 'NOT_PARTICIPATED' ||
          g.value.type === 'EXEMPTED'
        ) {
          return {
            isNew: false,
            studentId: g.studentId,
            suffix: null,
            type: g.value.type,
            value: '',
          } satisfies GradeTableGrade
        }

        return {
          isNew: false,
          studentId: g.studentId,
          suffix: null,
          type: 'REGULAR',
          value: '',
        } satisfies GradeTableGrade
      }),
      type: assessmentDetail?.assessment.type || 'default',
      writtenAt: assessmentDetail?.assessment.writtenAt || null,
    } satisfies AssessmentsGradesFormFields as AssessmentsGradesFormFields,
    onSubmit: async ({ value }) => {
      if (!assessmentId) {
        return
      }

      const assessmentTx = assessmentCollection.update(
        assessmentId,
        (draft) => {
          draft.displayName = value.displayName
          draft.type = value.type
          draft.writtenAt = value.writtenAt
        }
      )

      const gradeTx = await createGradeTransaction()
        .mutate(() => {
          value.grades.forEach((g) => {
            const gradeId = createGradeId({
              assessmentId,
              studentId: g.studentId,
            })

            let gradeValue: GradeValue = {
              suffix: g.suffix,
              type: 'REGULAR',
              value: g.value,
            }

            if (g.type === 'NOT_PARTICIPATED') {
              gradeValue = {
                type: 'NOT_PARTICIPATED',
              }
            } else if (g.type === 'NOT_ASSESSABLE') {
              gradeValue = {
                type: 'EXEMPTED',
              }
            }

            if (g.isNew === false) {
              gradeCollection.update(gradeId, (draft) => {
                draft.value = gradeValue
                draft.updatedAt = new Date().toISOString()
              })
            } else {
              gradeCollection.insert({
                assessmentId,
                id: gradeId,
                studentId: g.studentId,
                updatedAt: new Date().toISOString(),
                value: gradeValue,
              })
            }
          })
        })
        .commit()

      await Promise.all([assessmentTx.when('settled'), gradeTx.when('settled')])

      form.reset()
    },
  })

  const hasChanges = useSelector(form.store, (s) => !s.isDefaultValue)

  const calculationConfigByGradeLevelAndEducationTrack =
    useCalculationConfigByGradeLevelAndEducationTrack()

  const handleAutoFocus = useCallback(() => {
    if (!highlightedStudentId) {
      return
    }

    const inputId = createGradeSelectorId(highlightedStudentId)

    const element = document.getElementById(inputId)

    if (element) {
      element.focus()
      element.scrollIntoView(false)
    }
  }, [highlightedStudentId])

  const closeDialog = useCallback(() => {
    useAssessmentGradesDialog.setState({ isOpen: false, props: {} })
    form.reset()
  }, [form])

  const handleDeleteAssessment = useCallback(() => {
    if (!assessmentId) {
      return
    }

    showAlertDialog({
      abortText: 'Abbrechen',
      confirmText: 'Bewertung löschen',
      description:
        'Möchten Sie die Bewertung wirklich löschen? Damit werden auch alle Noten gelöscht.',
      onConfirm: async () => {
        assessmentCollection.delete(assessmentId)
        closeDialog()
      },
      title: 'Bewertung löschen?',
    })
  }, [assessmentId, closeDialog])

  const assessmentType = useSelector(form.store, (s) => s.values.type)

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
            <FormWrapper.Header>
              <Header.Root>
                <Header.Row>
                  <Header.Items>
                    <div>
                      <Breadcrumbs.Root className="text-gray-500">
                        <Breadcrumbs.Item>
                          <Breadcrumbs.ItemText>
                            {createSchoolYearDisplayName(
                              assessmentSchoolYearSemesters[0]?.schoolYearId,
                              assessmentSchoolYearSemesters.map((s) => ({
                                endsAt: s.endsAt,
                                startsAt: s.startsAt,
                              }))
                            )}
                          </Breadcrumbs.ItemText>
                        </Breadcrumbs.Item>
                        <Breadcrumbs.Item>
                          <Breadcrumbs.Icon />
                          <Breadcrumbs.ItemText>
                            {assessmentDetail?.subject?.displayName}
                          </Breadcrumbs.ItemText>
                        </Breadcrumbs.Item>
                      </Breadcrumbs.Root>

                      <Dialog.Title asChild>
                        <Header.Title
                          info={
                            <GradeAverage
                              form={form}
                              fields={{
                                grades: 'grades',
                              }}
                            />
                          }
                        >
                          {assessmentDetail?.assessment.displayName ||
                            'Bewertung'}
                        </Header.Title>
                      </Dialog.Title>
                    </div>
                  </Header.Items>

                  <Dialog.Description className="sr-only">
                    Hier können Sie die Noten für die Bewertung festlegen.
                  </Dialog.Description>

                  <Header.Items>
                    <IconButton
                      label="Bewertung löschen"
                      colorMode="red"
                      variant="decent"
                      onClick={handleDeleteAssessment}
                    >
                      <PiTrash />
                    </IconButton>
                    <Dialog.Close />
                  </Header.Items>
                </Header.Row>

                <Header.Row>
                  <div>
                    <form.AppField name="type">
                      {(field) => {
                        const assessmentTypeMap = new Map<
                          Assessment['type'],
                          Set<string>
                        >()

                        calculationConfigByGradeLevelAndEducationTrack.forEach(
                          (config) => {
                            Object.entries(config.categories).forEach(
                              ([type, value]) => {
                                assessmentTypeMap
                                  .getOrInsert(
                                    type as Assessment['type'],
                                    new Set()
                                  )
                                  .add(value.displayName)
                              }
                            )
                          }
                        )

                        const categoryOptions = Array.from(
                          assessmentTypeMap.entries()
                        )
                          .map(([type, displayNames]) => ({
                            label: [...displayNames].join(', '),
                            value: type,
                          }))
                          .sort((a, b) => a.label.localeCompare(b.label))

                        return (
                          <div className="flex gap-2">
                            <SelectField
                              id={'assessment-type'}
                              placeholder="Kategorie"
                              label="Kategorie"
                              orientation="vertical"
                              options={categoryOptions}
                              value={field.state.value}
                              onChange={([newValue]) => {
                                field.setValue(newValue as Assessment['type'])
                              }}
                              required
                            />
                          </div>
                        )
                      }}
                    </form.AppField>
                  </div>

                  <div className="w-120">
                    <form.AppField name="displayName">
                      {(field) => (
                        <field.TextInput
                          label="Anzeigename"
                          orientation="vertical"
                        />
                      )}
                    </form.AppField>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center">
                      <form.AppField name="writtenAt">
                        {(field) => (
                          <field.DatePicker
                            label="Schreibdatum"
                            orientation="vertical"
                          />
                        )}
                      </form.AppField>
                    </div>
                  </div>
                </Header.Row>
              </Header.Root>
            </FormWrapper.Header>

            <FormWrapper.Content>
              <GradeSelectorTable
                form={form}
                fields={{ grades: 'grades' }}
                assessmentId={assessmentId || null}
                mode="assessment"
                semesterId={
                  assessmentDetail?.assessment.semesterId ||
                  ('' as Semester['id'])
                }
                assessmentType={assessmentType}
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
