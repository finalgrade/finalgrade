import { createClassGroupTeacherId } from '@repo/api/library/entites/class-group-teacher/class-group-teacher.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import { FieldSet } from '@repo/ui/components/forms/field/field-set.js'
import { Section } from '@repo/ui/components/section.js'
import { Sheet } from '@repo/ui/components/sheet.js'
import {
  classGroupTeacherCollection,
  createClassGroupTeacherTransaction,
} from '@/api/db/classgroup-teacher.js'
import { useActiveSchoolYear } from '@/api/queries.js'
import { useAppForm } from '@/components/forms/form.js'
import { ClassGroupsPerSemesterSelector } from '@/components/semester-assignment/components/classgroup-semester-selector.jsx'
import { useClassGroupsPerSemesterOfClassGroupTeacher } from '@/components/semester-assignment/initial-value-hooks.js'
import { useEditTeacherSheet } from '../use-edit-teacher-sheet.js'

export const SemesterTabContent = () => {
  const teacherId = useEditTeacherSheet((s) => s.props?.teacherId || null)

  const activeSchoolYear = useActiveSchoolYear()

  const classGroupsPerSemester = useClassGroupsPerSemesterOfClassGroupTeacher(
    teacherId,
    activeSchoolYear.schoolYearId
  )

  const form = useAppForm({
    defaultValues: {
      classGroups: classGroupsPerSemester,
    },
    onSubmit: async ({ value }) => {
      if (!teacherId) {
        return
      }

      const tx = createClassGroupTeacherTransaction()

      const upsertTx = tx.mutate(() => {
        const nextClassGroupTeacherMap = new Map(
          value.classGroups.flatMap((entry) =>
            entry.semesterIds.map((semesterId) => {
              const id = createClassGroupTeacherId({
                classGroupId: entry.id,
                semesterId: semesterId as Semester['id'],
                teacherId,
              })
              return [
                id,
                {
                  classGroupId: entry.id,
                  id,
                  schoolYearId: activeSchoolYear.schoolYearId,
                  semesterId: semesterId as Semester['id'],
                  teacherId,
                },
              ] as const
            })
          )
        )

        Array.from(classGroupTeacherCollection.values())
          .filter(
            (row) =>
              row.teacherId === teacherId &&
              row.schoolYearId === activeSchoolYear.schoolYearId
          )
          .forEach((row) => {
            if (!nextClassGroupTeacherMap.has(row.id)) {
              classGroupTeacherCollection.delete(row.id)
            }
          })

        Array.from(nextClassGroupTeacherMap.values()).forEach((entry) => {
          if (!classGroupTeacherCollection.has(entry.id)) {
            classGroupTeacherCollection.insert(entry)
          }
        })
      })

      const res = await upsertTx.commit()

      await res.when('settled')
    },
  })

  return (
    <Sheet.Tab
      value="semester"
      title="Semester"
      description="Semester Informationen zum Lehrer"
    >
      <Sheet.Body>
        <Section.Body>
          <FieldSet.Root orientation="vertical">
            <FieldSet.Content>
              <form.AppField name="classGroups">
                {(field) => (
                  <ClassGroupsPerSemesterSelector
                    value={field.state.value}
                    onChange={(nextValue) => {
                      field.setValue(nextValue)
                    }}
                  />
                )}
              </form.AppField>
            </FieldSet.Content>
          </FieldSet.Root>
        </Section.Body>
      </Sheet.Body>
      <Sheet.Footer form={form} />
    </Sheet.Tab>
  )
}
