import type { StudentSemesterId } from '@repo/api/library/entites/student-semester/student-semester.js'
import type { DocumentText } from '@repo/api/library/entites/text-template/document-text.js'
import { FieldSet } from '@repo/ui/components/forms/field/field-set.js'
import { Section } from '@repo/ui/components/section.js'
import { inArray, useLiveQuery } from '@tanstack/react-db'
import {
  createStudentSemesterTransaction,
  studentSemesterCollection,
} from '@/api/db/student-semester.js'
import { textTemplateCollection } from '@/api/db/text-template.js'
import { useAppForm } from '@/components/forms/form.jsx'
import { TextTemplatesCategoryField } from '../../fields/text-template-field.jsx'
import {
  useClassGroup,
  useDocumentPageParams,
  useStudents,
} from '../../hooks.js'
import { TabPage } from '../page-components.jsx'
import { StudentLabel } from '../student-label.jsx'

export const TextTemplateSelectForm = () => {
  const { classGroupId: classgroupId, semesterId } = useDocumentPageParams()
  const { data: classGroup } = useClassGroup()

  const { data: students = [] } = useStudents({
    classGroupId: classgroupId,
    semesterId,
  })

  const gradeLevel = classGroup?.gradeLevel ?? 0

  const { data: textTemplates = [] } = useLiveQuery({
    query: (q) =>
      q
        .from({ ct: textTemplateCollection })
        .where(({ ct }) => inArray(gradeLevel, ct.gradeLevels)),
  })

  const form = useAppForm({
    defaultValues: {
      students: students.map(({ studentSemester }) => ({
        performance: studentSemester.config.comments.performance ?? {
          additionalComment: '' as DocumentText,
          selectedTemplates: [],
        },
        student: studentSemester.config.comments.student ?? {
          additionalComment: '' as DocumentText,
          selectedTemplates: [],
        },
        studentSemesterId: studentSemester.id,
      })),
    },
    onSubmit: async ({ value }) => {
      const tx = createStudentSemesterTransaction()
      tx.mutate(() => {
        value.students.forEach(
          ({ studentSemesterId, student, performance }) => {
            studentSemesterCollection.update(
              studentSemesterId as StudentSemesterId,
              (draft) => {
                draft.config.comments.student = student
                draft.config.comments.performance = performance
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

  const studentTextTemplates = textTemplates.filter((t) => t.type === 'student')
  const performanceTextTemplates = textTemplates.filter(
    (t) => t.type === 'performance'
  )

  return (
    <TabPage.Root>
      <TabPage.Header
        title="Textvorlagen"
        description="Textvorlagen für jeden Schüler"
      />
      <TabPage.Content>
        <Section.Root>
          <Section.Body>
            <form.Field name="students" mode="array">
              {(studentsField) =>
                studentsField.state.value.map((entry, index) => {
                  const { student, studentSemester } = students[index] ?? {}

                  const isLocked = !!studentSemester?.config.lockedAt

                  return (
                    <FieldSet.Root
                      key={entry.studentSemesterId}
                      className="mb-6"
                    >
                      <FieldSet.Header className="w-40">
                        <StudentLabel
                          firstName={student?.firstName || ''}
                          lastName={student?.lastName || ''}
                        />
                      </FieldSet.Header>
                      <FieldSet.Content>
                        {studentTextTemplates.length > 0 && (
                          <FieldSet.Group>
                            <form.Field name={`students[${index}].student`}>
                              {(field) => (
                                <TextTemplatesCategoryField
                                  label="Schülerbericht"
                                  textTemplates={studentTextTemplates}
                                  value={field.state.value}
                                  onChange={field.handleChange}
                                  disabled={isLocked}
                                />
                              )}
                            </form.Field>
                          </FieldSet.Group>
                        )}

                        {performanceTextTemplates.length > 0 && (
                          <FieldSet.Group>
                            <form.Field name={`students[${index}].performance`}>
                              {(field) => (
                                <TextTemplatesCategoryField
                                  label="Leistungsbericht"
                                  textTemplates={performanceTextTemplates}
                                  value={field.state.value}
                                  onChange={field.handleChange}
                                  disabled={isLocked}
                                />
                              )}
                            </form.Field>
                          </FieldSet.Group>
                        )}
                      </FieldSet.Content>
                    </FieldSet.Root>
                  )
                })
              }
            </form.Field>
          </Section.Body>
        </Section.Root>
      </TabPage.Content>
      <TabPage.Footer form={form as any} />
    </TabPage.Root>
  )
}
