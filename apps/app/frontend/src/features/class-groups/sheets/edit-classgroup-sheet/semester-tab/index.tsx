import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import { createStudentSemesterId } from '@repo/api/library/entites/student-semester/student-semester.js'
import { DEFAULT_STUDENT_SEMESTER_CONFIG } from '@repo/api/library/entites/student-semester/student-semester-config.js'
import type { ClassGroupOutput } from '@repo/api/library/services/group/dto/output.js'
import { Section } from '@repo/ui/components/section.js'
import { Sheet } from '@repo/ui/components/sheet.js'
import { mergeDefaults } from '@repo/utils'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { classGroupCollection } from '@/api/db/class-group.js'
import {
  createStudentSemesterTransaction,
  studentSemesterCollection,
} from '@/api/db/student-semester.js'
import { useActiveSchoolYear } from '@/api/queries.js'
import { useAppForm } from '@/components/forms/form.js'
import { StudentsPerSemesterSelector } from '@/components/semester-assignment/components/students-semester-selector.jsx'
import { useStudentsPerSemesterOfClassGroup } from '@/components/semester-assignment/initial-value-hooks.js'
import { useEditClassGroupSheet } from '../use-edit-classgroup-sheet.js'

export const StudentsTabContent = () => {
  const activeSchoolYear = useActiveSchoolYear()

  const classGroupId = useEditClassGroupSheet(
    (s) => s.props?.classGroupId || ('' as ClassGroupOutput['id'])
  )

  const { data: classGroup } = useLiveQuery({
    query: (q) => {
      if (!classGroupId) {
        return null
      }

      return q
        .from({ s: classGroupCollection })
        .where(({ s }) => eq(s.id, classGroupId))
        .findOne()
    },
  })

  const studentsPerSemester = useStudentsPerSemesterOfClassGroup(
    classGroupId,
    activeSchoolYear.schoolYearId
  )

  const form = useAppForm({
    defaultValues: {
      students: studentsPerSemester,
    },
    onSubmit: async ({ value }) => {
      const tx = createStudentSemesterTransaction()

      const upsertTx = tx.mutate(() => {
        const nextStudentSemesterMap = new Map(
          value.students.flatMap((entry) =>
            entry.semesterIds.map((semesterId) => {
              const id = createStudentSemesterId({
                semesterId,
                studentId: entry.id,
              })
              return [
                id,
                {
                  classGroupId,
                  config: mergeDefaults(DEFAULT_STUDENT_SEMESTER_CONFIG),
                  id,
                  schoolYearId: activeSchoolYear.schoolYearId,
                  semesterId,
                  studentId: entry.id,
                },
              ] as const
            })
          )
        )

        Array.from(studentSemesterCollection.values())
          .filter(
            (ss) =>
              ss.classGroupId === classGroupId &&
              ss.schoolYearId === activeSchoolYear.schoolYearId
          )
          .forEach((ss) => {
            if (!nextStudentSemesterMap.has(ss.id)) {
              studentSemesterCollection.update(ss.id, (draft) => {
                draft.classGroupId = null
              })
            }
          })

        Array.from(nextStudentSemesterMap.values()).forEach((entry) => {
          if (!studentSemesterCollection.has(entry.id)) {
            studentSemesterCollection.insert(entry)
          } else {
            studentSemesterCollection.update(entry.id, (draft) => {
              draft.classGroupId = entry.classGroupId
            })
          }
        })
      })

      const res = await upsertTx.commit()

      await res.when('settled')
    },
  })

  const gradeLevels = classGroup?.gradeLevel
    ? [classGroup.gradeLevel]
    : ([0] as GradeLevel[])

  return (
    <Sheet.Tab
      value="student"
      title="Schüler"
      description="Informationen über die Schüler der Gruppe"
    >
      <Sheet.Body>
        <Section.Root>
          <Section.Body>
            <form.AppField name="students">
              {(field) => (
                <StudentsPerSemesterSelector
                  gradeLevels={gradeLevels}
                  value={field.state.value}
                  onChange={(nextValue) => {
                    field.setValue(nextValue)
                  }}
                />
              )}
            </form.AppField>
          </Section.Body>
        </Section.Root>
      </Sheet.Body>
      <Sheet.Footer form={form} />
    </Sheet.Tab>
  )
}
