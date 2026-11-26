import type { HTMLProps } from '@ark-ui/react'
import type { StudentSemesterId } from '@repo/api/library/entites/student-semester/student-semester.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { Section } from '@repo/ui/components/section.js'
import { tw } from '@repo/ui/lib/tw.js'
import type { FC } from 'react'
import { PiBinary, PiLockSimple } from 'react-icons/pi'
import {
  createStudentSemesterTransaction,
  studentSemesterCollection,
} from '@/api/db/student-semester.js'
import { Focus } from '@/components/focus/index.jsx'
import { useAppForm } from '@/components/forms/form.jsx'
import { AbsenceNumberInput } from '../../fields/absence-field.jsx'
import { useDocumentPageParams, useStudents } from '../../hooks.js'
import { TabPage } from '../page-components.jsx'
import { StudentLabel } from '../student-label.jsx'

const Th: FC<HTMLProps<'th'>> = (props) => {
  return (
    <th
      className="pt-2 pb-4 text-left text-sm font-medium text-gray-400 uppercase"
      {...props}
    />
  )
}

const Td: FC<HTMLProps<'td'>> = ({ className, ...props }) => {
  return (
    <td className={tw('py-1 text-sm text-gray-700', className)} {...props} />
  )
}

export const MultiAttendanceForm = () => {
  const { classGroupId: classgroupid, semesterId } = useDocumentPageParams()
  const { data: students = [] } = useStudents({
    classGroupId: classgroupid,
    semesterId,
  })

  const form = useAppForm({
    defaultValues: {
      students: students.map(({ studentSemester }) => ({
        absenceExcused: studentSemester.config.absenceExcused ?? null,
        absenceUnexcused: studentSemester.config.absenceUnexcused ?? null,
        studentSemesterId: studentSemester.id,
      })),
    },
    onSubmit: async ({ value }) => {
      const tx = createStudentSemesterTransaction()
      tx.mutate(() => {
        value.students.forEach(
          ({ studentSemesterId, absenceExcused, absenceUnexcused }) => {
            studentSemesterCollection.update(
              studentSemesterId as StudentSemesterId,
              (draft) => {
                draft.config.absenceExcused = absenceExcused
                draft.config.absenceUnexcused = absenceUnexcused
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

  const handleFillWithZero = () => {
    const currentValues = form.state.values
    const newValues = {
      students: currentValues.students.map((student) => ({
        ...student,
        absenceExcused: student.absenceExcused ?? 0,
        absenceUnexcused: student.absenceUnexcused ?? 0,
      })),
    }
    form.setFieldValue('students', newValues.students)
  }

  return (
    <TabPage.Root>
      <TabPage.Header
        title="Anwesenheit"
        description="Fehltage der Schülerin oder des Schülers angeben"
      >
        <IconButton
          label="Mit 0 auffüllen"
          variant="decent"
          onClick={handleFillWithZero}
        >
          <PiBinary />
        </IconButton>
      </TabPage.Header>
      <TabPage.Content>
        <Section.Root>
          <Section.Body>
            <table className="w-md table-auto border-collapse">
              <thead className="sticky top-0 bg-white">
                <tr>
                  <Th>Schüler</Th>
                  <Th>entschuldigt</Th>
                  <Th>unentschuldigt</Th>
                  <Th />
                </tr>
              </thead>

              <tbody>
                <Focus.Root groupId="absence">
                  <form.Field name="students" mode="array">
                    {(studentsField) =>
                      studentsField.state.value.map((entry, index) => {
                        const { student, studentSemester } =
                          students[index] ?? {}

                        const isLocked = !!studentSemester?.config.lockedAt

                        return (
                          <tr key={entry.studentSemesterId}>
                            <Td className="">
                              <StudentLabel
                                firstName={student?.firstName || ''}
                                lastName={student?.lastName || ''}
                              />
                            </Td>
                            <Td>
                              <form.Field
                                name={`students[${index}].absenceExcused`}
                              >
                                {(field) => (
                                  <Focus.Field
                                    id={`absence-excused-${index}`}
                                    x={0}
                                    y={index}
                                    disabled={isLocked}
                                  >
                                    <AbsenceNumberInput
                                      value={field.state.value ?? null}
                                      onChange={(v) => {
                                        field.handleChange(v)
                                      }}
                                      disabled={isLocked}
                                    />
                                  </Focus.Field>
                                )}
                              </form.Field>
                            </Td>
                            <Td>
                              <form.Field
                                name={`students[${index}].absenceUnexcused`}
                              >
                                {(field) => (
                                  <Focus.Field
                                    id={`absence-unexcused-${index}`}
                                    x={1}
                                    y={index}
                                    disabled={isLocked}
                                  >
                                    <AbsenceNumberInput
                                      value={field.state.value ?? null}
                                      onChange={(v) => field.handleChange(v)}
                                      disabled={isLocked}
                                    />
                                  </Focus.Field>
                                )}
                              </form.Field>
                            </Td>
                            <Td>
                              {isLocked && (
                                <PiLockSimple className="text-gray-500" />
                              )}
                            </Td>
                          </tr>
                        )
                      })
                    }
                  </form.Field>
                </Focus.Root>
              </tbody>
            </table>
          </Section.Body>
        </Section.Root>
      </TabPage.Content>
      <TabPage.Footer form={form as any} />
    </TabPage.Root>
  )
}
