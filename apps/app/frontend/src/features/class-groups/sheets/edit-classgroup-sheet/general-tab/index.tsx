import { createClassGroupTeacherId } from '@repo/api/library/entites/class-group-teacher/class-group-teacher.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { ClassGroupOutput } from '@repo/api/library/services/group/dto/output.js'
import { FieldSet } from '@repo/ui/components/forms/field/field-set.js'
import { Section } from '@repo/ui/components/section.js'
import { Sheet } from '@repo/ui/components/sheet.js'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { classGroupCollection } from '@/api/db/class-group.js'
import {
  classGroupTeacherCollection,
  createClassGroupTeacherTransaction,
} from '@/api/db/classgroup-teacher.js'
import { useSettings } from '@/api/db/settings.js'
import { useActiveSchoolYear } from '@/api/queries.js'
import { useAppForm } from '@/components/forms/form.js'
import { classGroupLetterOptions } from '@/components/importer/pages/selector/classgroups.js'
import { TeacherPerSemesterSelector } from '@/components/semester-assignment/components/teacher-semester-selector.jsx'
import { useClassGroupTeachersPerSemesterOfClassGroup } from '@/components/semester-assignment/initial-value-hooks.js'
import { useEditClassGroupSheet } from '../use-edit-classgroup-sheet.js'

export const GeneralTabContent = () => {
  const activeSchoolYear = useActiveSchoolYear()

  const classGroupId = useEditClassGroupSheet(
    (s) => s.props?.classGroupId || ('' as ClassGroupOutput['id'])
  )

  const mode = useEditClassGroupSheet((s) => s.props?.mode || 'update')

  const settings = useSettings()

  const { data: classGroup } = useLiveQuery({
    query: (q) => {
      if (!classGroupId || mode === 'insert') {
        return null
      }

      return q
        .from({ s: classGroupCollection })
        .where(({ s }) => eq(s.id, classGroupId))
        .findOne()
    },
  })

  const classGroupTeachersPerSemester =
    useClassGroupTeachersPerSemesterOfClassGroup(
      mode === 'insert' ? null : classGroupId,
      activeSchoolYear.schoolYearId
    )

  const form = useAppForm({
    defaultValues: {
      gradeLevel:
        classGroup?.gradeLevel || settings?.minGradeLevel || (0 as GradeLevel),
      index: classGroup?.index.toString() || '0',
      teachers: classGroupTeachersPerSemester,
    },
    onSubmit: async ({ value }) => {
      const nextGroup: Omit<ClassGroupOutput, 'createdAt' | 'updatedAt'> = {
        gradeLevel: value.gradeLevel,
        id: classGroupId,
        index: Number.parseInt(value.index, 10),
        schoolYearId: activeSchoolYear.schoolYearId,
        semesterConfig: classGroup?.semesterConfig ?? {},
      }

      const now = new Date().toISOString()

      if (mode === 'insert') {
        await classGroupCollection.insert({
          ...nextGroup,
          createdAt: now,
          updatedAt: now,
        })
      } else {
        await classGroupCollection.update(classGroupId, (draft) => {
          Object.assign(draft, {
            ...nextGroup,
            createdAt: draft.createdAt,
            updatedAt: now,
          } satisfies ClassGroupOutput)
        })
      }

      const tx = createClassGroupTeacherTransaction()

      const upsertTx = tx.mutate(() => {
        const nextClassGroupTeacherMap = new Map(
          value.teachers.flatMap((entry) =>
            entry.semesterIds.map((semesterId) => {
              const id = createClassGroupTeacherId({
                classGroupId,
                semesterId: semesterId as Semester['id'],
                teacherId: entry.id,
              })
              return [
                id,
                {
                  classGroupId,
                  id,
                  schoolYearId: activeSchoolYear.schoolYearId,
                  semesterId: semesterId as Semester['id'],
                  teacherId: entry.id,
                },
              ] as const
            })
          )
        )

        Array.from(classGroupTeacherCollection.values())
          .filter(
            (row) =>
              row.classGroupId === classGroupId &&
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

      form.reset()

      useEditClassGroupSheet.setState({
        props: {
          mode: 'update',
        },
      })
    },
  })

  return (
    <Sheet.Tab
      value="general"
      title="Allgemein"
      description="Allgemeine Informationen zum Groupen"
    >
      <Sheet.Body>
        <Section.Root>
          <Section.Body>
            <FieldSet.Root orientation="vertical">
              <FieldSet.Header>
                <FieldSet.Title>Allgemeine Informationen</FieldSet.Title>
                <FieldSet.Description>
                  Persönliche Informationen des Schülers
                </FieldSet.Description>
              </FieldSet.Header>
              <FieldSet.Content>
                <form.AppField name="gradeLevel">
                  {(field) => (
                    <field.SingleGradeLevel
                      label="Stufe"
                      description="Klassenstufe"
                    />
                  )}
                </form.AppField>
                <form.AppField name="index">
                  {(field) => (
                    <field.Select
                      label="Bezeichnung"
                      options={classGroupLetterOptions}
                      placeholder="Bezeichnung auswählen"
                      description="Wird im Namen der Klasse verwendet"
                      required
                    />
                  )}
                </form.AppField>
              </FieldSet.Content>
            </FieldSet.Root>
          </Section.Body>
        </Section.Root>

        <Section.Root>
          <Section.Body>
            <FieldSet.Root orientation="vertical">
              <FieldSet.Header>
                <FieldSet.Title>Klassenlehrer</FieldSet.Title>
                <FieldSet.Description>
                  Lehrer, die dieser Klasse zugeordnet sind
                </FieldSet.Description>
              </FieldSet.Header>
              <FieldSet.Content>
                <form.AppField name="teachers">
                  {(field) => (
                    <TeacherPerSemesterSelector
                      gradeLevelofSemester={
                        classGroup?.gradeLevel ?? (0 as GradeLevel)
                      }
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
        </Section.Root>
      </Sheet.Body>
      <Sheet.Footer form={form} alwaysVisible={mode === 'insert'} />
    </Sheet.Tab>
  )
}
