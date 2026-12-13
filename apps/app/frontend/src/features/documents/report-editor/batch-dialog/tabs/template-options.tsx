import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { StudentSemesterId } from '@repo/api/library/entites/student-semester/student-semester.js'
import { Alert } from '@repo/ui/components/alert.js'
import { FieldSet } from '@repo/ui/components/forms/field/field-set.js'
import { Section } from '@repo/ui/components/section.js'
import { getByKey } from '@repo/utils'
import { useMemo } from 'react'
import { unique } from 'remeda'
import {
  createStudentSemesterTransaction,
  studentSemesterCollection,
} from '@/api/db/student-semester.js'
import { useActiveSchoolYear, useClassGroup } from '@/api/queries.jsx'
import { useSemesterOptionsResolver } from '@/api/template-hooks.js'
import { useAppForm } from '@/components/forms/form.jsx'
import { TemplateOptionMapField } from '../../../../../components/forms/template-options/template-option-field.jsx'
import {
  useDocumentPageParams,
  useStudents,
  useTemplateSemesterOptions,
} from '../../hooks.js'
import { TabPage } from '../page-components.jsx'
import { StudentLabel } from '../student-label.jsx'

export const TemplateOptionsForm = () => {
  const {
    semesterId,
    classGroupId: classgroupId,
    templateName,
  } = useDocumentPageParams()

  const activeSchoolYear = useActiveSchoolYear()

  const { data: students = [] } = useStudents({
    classGroupId: classgroupId,
    semesterId,
  })

  const { data: classGroup } = useClassGroup(
    classgroupId,
    activeSchoolYear.schoolYearId
  )

  const gradeLevel = classGroup?.gradeLevel ?? (0 as GradeLevel)
  const educationTracks = useMemo(
    () =>
      unique(
        students.map(
          ({ studentSemester }) => studentSemester.config.educationTrack
        )
      ),
    [students]
  )

  const semesterIndex = useMemo(
    () =>
      activeSchoolYear.semesters.find((s) => s.id === semesterId)?.index ?? -1,
    [activeSchoolYear, semesterId]
  )

  const semesterOptionDefinitions = useTemplateSemesterOptions({
    scope: 'student',
    semesterId,
    templateName,
  })

  const { resolvedSemesterOptions } = useSemesterOptionsResolver({
    semesterId,
    studentId: null,
    templateName,
  })

  const form = useAppForm({
    defaultValues: {
      students: students.map(({ studentSemester }) => ({
        semesterOptionsOverrideMap:
          getByKey(
            studentSemester.config.templateSemesterOptionsOverrideMap,
            templateName
          ) ?? {},
        studentSemesterId: studentSemester.id,
      })),
    },
    onSubmit: async ({ value }) => {
      const tx = createStudentSemesterTransaction()
      tx.mutate(() => {
        value.students.forEach(
          ({ studentSemesterId, semesterOptionsOverrideMap }) => {
            studentSemesterCollection.update(
              studentSemesterId as StudentSemesterId,
              (draft) => {
                draft.config.templateSemesterOptionsOverrideMap = {
                  ...draft.config.templateSemesterOptionsOverrideMap,
                  [templateName]: semesterOptionsOverrideMap,
                }
              }
            )
          }
        )
      })
      await tx.commit()
      await tx.when('settled')

      form.reset()
    },
  })

  return (
    <TabPage.Root>
      <TabPage.Header
        title="Template Optionen"
        description="Hier kannst du die Layout Optionen und die Semester Optionen des Templates pro Schüler einstellen."
      />
      <TabPage.Content>
        <Section.Root>
          <Section.Header title="Schüler Einstellungen" />
          <Section.Body>
            {semesterOptionDefinitions.length === 0 ? (
              <Alert
                title="Keine Optionen verfügbar"
                description="Dieses Dokument hat keine weiteren Dokument Optionen."
              />
            ) : (
              <form.Field name="students" mode="array">
                {(studentsField) =>
                  studentsField.state.value.map((entry, index) => {
                    const { student, studentSemester } = students[index] ?? {}

                    const isLocked = !!studentSemester?.config.lockedAt

                    return (
                      <FieldSet.Root
                        key={entry.studentSemesterId}
                        className="mb-12"
                        orientation="horizontal"
                      >
                        <FieldSet.Header className="w-40">
                          <StudentLabel
                            firstName={student?.firstName || ''}
                            lastName={student?.lastName || ''}
                          />
                        </FieldSet.Header>
                        <FieldSet.Content>
                          <form.Field
                            name={`students[${index}].semesterOptionsOverrideMap`}
                          >
                            {(field) => (
                              <TemplateOptionMapField
                                optionDefinitions={semesterOptionDefinitions}
                                value={field.state.value}
                                defaultValueMap={
                                  resolvedSemesterOptions.layers.template
                                    .effectiveMap
                                }
                                onChange={field.handleChange}
                                canReset
                                disabled={isLocked}
                                visibilityFilterValues={{
                                  documentData: null,
                                  educationTracks,
                                  gradeLevel,
                                  semesterIndex,
                                }}
                              />
                            )}
                          </form.Field>
                        </FieldSet.Content>
                      </FieldSet.Root>
                    )
                  })
                }
              </form.Field>
            )}
          </Section.Body>
        </Section.Root>
      </TabPage.Content>
      <TabPage.Footer form={form as any} />
    </TabPage.Root>
  )
}
