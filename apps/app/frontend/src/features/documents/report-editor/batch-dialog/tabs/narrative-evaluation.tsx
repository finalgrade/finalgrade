import type { StudentSemesterId } from '@repo/api/library/entites/student-semester/student-semester.js'
import type { DocumentText } from '@repo/api/library/entites/text-template/document-text.js'
import { TextDialogWithInputField } from '@repo/ui/components/forms/fields/text-dialog-with-input.jsx'
import { Section } from '@repo/ui/components/section.js'
import {
  createStudentSemesterTransaction,
  studentSemesterCollection,
} from '@/api/db/student-semester.js'
import { DocumentCommentInfo } from '@/components/forms/app-fields/document-comment.jsx'
import { useAppForm } from '@/components/forms/form.jsx'
import { useDocumentPageParams, useStudents } from '../../hooks.js'
import { TabPage } from '../page-components.jsx'

export const MultiNarrativeEvaluationForm = () => {
  const { classGroupId: classgroupid, semesterId } = useDocumentPageParams()

  const { data: students = [] } = useStudents({
    classGroupId: classgroupid,
    semesterId,
  })

  const form = useAppForm({
    defaultValues: {
      students: students.map(({ studentSemester }) => ({
        narrativeEvaluation: studentSemester.config.narrativeEvaluation ?? '',
        studentSemesterId: studentSemester.id,
      })),
    },
    onSubmit: async ({ value }) => {
      const tx = createStudentSemesterTransaction()
      tx.mutate(() => {
        value.students.forEach(({ studentSemesterId, narrativeEvaluation }) => {
          studentSemesterCollection.update(
            studentSemesterId as StudentSemesterId,
            (draft) => {
              draft.config.narrativeEvaluation = narrativeEvaluation
            }
          )
        })
      })
      await tx.commit()
      await tx.when('settled')

      form.reset()
    },
  })

  return (
    <TabPage.Root>
      <TabPage.Header
        title="Lernentwicklungsberichte"
        description="Lernentwicklungsberichte für jeden Schüler"
      />
      <TabPage.Content>
        <Section.Root>
          <Section.Body>
            <form.Field name="students" mode="array">
              {(studentsField) =>
                studentsField.state.value.map((entry, index) => {
                  const { student, studentSemester } = students[index] ?? {}
                  const studentName = student
                    ? `${student.firstName} ${student.lastName}`
                    : ''

                  const isLocked = !!studentSemester?.config.lockedAt
                  return (
                    <form.Field
                      key={entry.studentSemesterId}
                      name={`students[${index}].narrativeEvaluation`}
                    >
                      {(field) => (
                        <TextDialogWithInputField
                          id={entry.studentSemesterId}
                          title="Bericht"
                          subtitle="Lernentwicklungsbericht"
                          label={studentName}
                          value={field.state.value}
                          onChange={(val) =>
                            field.handleChange(val as DocumentText)
                          }
                          info={<DocumentCommentInfo />}
                          placeholder={`Lernentwicklungsbericht von ${studentName} eingeben...`}
                          disabled={isLocked}
                        />
                      )}
                    </form.Field>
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
