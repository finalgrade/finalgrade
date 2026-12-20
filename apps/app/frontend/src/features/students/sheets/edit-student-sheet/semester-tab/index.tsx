import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import {
  EDUCATION_TRACK_DISPLAY_NAMES,
  type EducationTrack,
} from '@repo/api/library/entites/settings/education-tracks.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import { createStudentSemesterId } from '@repo/api/library/entites/student-semester/student-semester.js'
import { DEFAULT_STUDENT_SEMESTER_CONFIG } from '@repo/api/library/entites/student-semester/student-semester-config.js'
import { createStudentSubjectAssignmentId } from '@repo/api/library/entites/student-subject-assignment/subject-assignment.js'
import type { ClassGroupOutput } from '@repo/api/library/services/group/dto/output.js'
import type { StudentSemesterOutput } from '@repo/api/library/services/student-semester/dto/output.js'
import type { StudentSubjectAssignmentOutput } from '@repo/api/library/services/student-subject-assigments/dto/output.js'
import type { SubjectOutput } from '@repo/api/library/services/subjects/dto/output.js'
import type { TeachingGroupOutput } from '@repo/api/library/services/teaching-groups/dto/output.js'
import { FieldSet } from '@repo/ui/components/forms/field/field-set.js'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.jsx'
import { Section } from '@repo/ui/components/section.js'
import { Sheet } from '@repo/ui/components/sheet.js'
import { getByIndex, merge } from '@repo/utils'
import { and, eq, useLiveQuery } from '@tanstack/react-db'
import { useSelector } from '@tanstack/react-store'
import { useCallback, useMemo } from 'react'
import { unique } from 'remeda'
import { useSettings } from '@/api/db/settings.js'
import {
  createStudentSemesterTransaction,
  studentSemesterCollection,
} from '@/api/db/student-semester.js'
import {
  createStudentSubjectAssignmentTransaction,
  studentSubjectAssignmentCollection,
} from '@/api/db/student-subject-assignment.js'
import {
  useActiveSchoolYear,
  useClassGroups,
  useSubjects,
  useTeachingGroups,
} from '@/api/queries.js'
import { useAppForm } from '@/components/forms/form.js'
import { ClassGroupsPerSemesterSelector } from '@/components/semester-assignment/components/classgroup-semester-selector.jsx'
import { TeachingGroupsPerSemesterSelector } from '@/components/semester-assignment/components/teaching-groups-semester-selector.jsx'
import {
  useClassGroupsPerSemesterOfStudent,
  useTeachingGroupsPerSemesterOfStudent,
} from '@/components/semester-assignment/initial-value-hooks.js'
import { SemesterField } from '@/components/semester-field.jsx'
import { useEditStudentSheet } from '../use-edit-student-sheet.js'
import { useSubjectsWithTeachingGroups } from './hooks.js'

export const useEducationTrackOptions = (): Array<{
  value: EducationTrack
  label: string
}> => {
  const settings = useSettings()

  const educationTrackOptions = useMemo(() => {
    return (
      settings?.educationTracks?.map((educationTrack) => ({
        label: EDUCATION_TRACK_DISPLAY_NAMES[educationTrack],
        value: educationTrack,
      })) || []
    )
  }, [settings])

  return educationTrackOptions
}

export const SemesterTabContent = () => {
  const studentId = useEditStudentSheet(
    (s) => s.props?.studentId || ('' as Student['id'])
  )

  const activeSchoolYear = useActiveSchoolYear()
  const settings = useSettings()

  const classGroupsPerSemester = useClassGroupsPerSemesterOfStudent(
    studentId,
    activeSchoolYear.schoolYearId
  )

  const teachingGroupsPerSemester = useTeachingGroupsPerSemesterOfStudent(
    studentId,
    activeSchoolYear.schoolYearId
  )

  const { data: teachingGroups = [] } = useTeachingGroups(
    activeSchoolYear.schoolYearId
  )

  const teachingGroupMap = useMemo(() => {
    return teachingGroups.reduce((acc, { teachingGroup }) => {
      acc.set(teachingGroup.id, teachingGroup)
      return acc
    }, new Map<TeachingGroupOutput['id'], TeachingGroupOutput>())
  }, [teachingGroups])

  const { data: classGroups = [] } = useClassGroups(
    activeSchoolYear.schoolYearId
  )

  const classGroupMap = useMemo(() => {
    return classGroups.reduce((acc, classGroup) => {
      acc.set(classGroup.id, classGroup)
      return acc
    }, new Map<ClassGroupOutput['id'], ClassGroupOutput>())
  }, [classGroups])

  const { data: subjects = [] } = useSubjects()

  const subjectMap = useMemo(() => {
    return subjects.reduce((acc, { subject }) => {
      acc.set(subject.id, subject)
      return acc
    }, new Map<SubjectOutput['id'], SubjectOutput>())
  }, [subjects])

  const { data: studentSemesters = [] } = useLiveQuery({
    query: (q) => {
      if (!studentId) {
        return undefined
      }

      return q
        .from({ ss: studentSemesterCollection })
        .where(({ ss }) =>
          and(
            eq(ss.studentId, studentId),
            eq(ss.schoolYearId, activeSchoolYear.schoolYearId)
          )
        )
    },
  })

  const form = useAppForm({
    defaultValues: {
      classGroups: classGroupsPerSemester,
      educationTracksPerSemester: studentSemesters.map((s) => {
        return {
          semesterId: s.semesterId,
          value: s.config.educationTrack,
        }
      }),
      teachingGroups: teachingGroupsPerSemester,
    },
    onSubmit: async ({ value }) => {
      if (!studentId) {
        return
      }

      const nextStudentSemesters = activeSchoolYear.semesters.map(
        (semester) => {
          const id = createStudentSemesterId({
            semesterId: semester.id,
            studentId,
          })

          const existingStudentSemester = studentSemesters.find(
            (s) => s.id === id
          )

          const nextClassGroupId =
            value.classGroups.find((membership) =>
              membership.semesterIds.some((sId) => sId === semester.id)
            )?.id || null

          const nextEducationTrack =
            value.educationTracksPerSemester.find(
              (e) => e.semesterId === semester.id
            )?.value ||
            settings?.educationTracks?.[0] ||
            'PRIMARY'

          return {
            classGroupId: nextClassGroupId,
            config: merge(
              {},
              DEFAULT_STUDENT_SEMESTER_CONFIG,
              existingStudentSemester?.config,
              {
                educationTrack: nextEducationTrack,
              }
            ),
            id,
            schoolYearId: activeSchoolYear.schoolYearId,
            semesterId: semester.id,
            studentId,
          } satisfies StudentSemesterOutput
        }
      )

      const studentSemesterTx = createStudentSemesterTransaction()

      studentSemesterTx.mutate(() => {
        nextStudentSemesters.forEach((nextStudentSemester) => {
          if (!studentSemesterCollection.has(nextStudentSemester.id)) {
            studentSemesterCollection.insert(nextStudentSemester)
          } else {
            studentSemesterCollection.update(
              nextStudentSemester.id,
              (draft) => {
                draft.classGroupId = nextStudentSemester.classGroupId
                draft.config = nextStudentSemester.config
              }
            )
          }
        })
      })

      const studentSubjectAssignmentTx =
        createStudentSubjectAssignmentTransaction()

      const nextStudentSubjectAssignmentMap = new Map<
        StudentSubjectAssignmentOutput['id'],
        StudentSubjectAssignmentOutput
      >()

      studentSubjectAssignmentCollection.forEach((assignment) => {
        if (assignment.studentId !== studentId) {
          return
        }

        if (assignment.schoolYearId !== activeSchoolYear.schoolYearId) {
          return
        }

        const teachingGroupChanges = value.teachingGroups.find(
          (t) => t.id === assignment.teachingGroupId
        )

        if (!teachingGroupChanges) {
          return
        }

        const teachingGroupHasNotThisSemester =
          !teachingGroupChanges.semesterIds.includes(assignment.semesterId)

        nextStudentSubjectAssignmentMap.set(assignment.id, {
          ...assignment,
          teachingGroupId: teachingGroupHasNotThisSemester
            ? null
            : assignment.teachingGroupId,
        })
      })

      activeSchoolYear.semesters.forEach((semester) => {
        const assigndTeachingGroupId =
          value.teachingGroups.find((t) => t.semesterIds.includes(semester.id))
            ?.id || null

        const assigndTeachingGroup = teachingGroupMap.get(
          assigndTeachingGroupId || ('' as TeachingGroupOutput['id'])
        )

        const subject = subjectMap.get(
          assigndTeachingGroup?.subjectId || ('' as SubjectOutput['id'])
        )

        if (!subject) {
          return
        }

        const id = createStudentSubjectAssignmentId({
          curriculumItemId: subject.curriculumItemId,
          semesterId: semester.id,
          studentId,
        })

        nextStudentSubjectAssignmentMap.set(id, {
          curriculumItemId: subject.curriculumItemId,
          id,
          schoolYearId: activeSchoolYear.schoolYearId,
          semesterId: semester.id,
          studentId,
          subjectId: subject.id,
          teachingGroupId: assigndTeachingGroupId || null,
        } as StudentSubjectAssignmentOutput)
      })

      studentSubjectAssignmentTx.mutate(() => {
        nextStudentSubjectAssignmentMap.forEach((assignment) => {
          if (!studentSubjectAssignmentCollection.has(assignment.id)) {
            studentSubjectAssignmentCollection.insert(assignment)
          } else {
            studentSubjectAssignmentCollection.update(
              assignment.id,
              (draft) => {
                draft.subjectId = assignment.subjectId
                draft.teachingGroupId = assignment.teachingGroupId
              }
            )
          }
        })
      })

      await Promise.all([
        (await studentSemesterTx.commit()).when('settled'),
        (await studentSubjectAssignmentTx.commit()).when('settled'),
      ])

      form.reset()
    },
  })

  const studentGradeLevels: GradeLevel[] = useSelector(
    form.store,
    useCallback(
      (s) => {
        return unique(
          s.values.classGroups
            .map((c) => classGroupMap.get(c.id)?.gradeLevel)
            .filter((g): g is GradeLevel => g !== undefined)
        )
      },
      [classGroupMap]
    )
  )

  const subjectsWithTeachingGroups = useSubjectsWithTeachingGroups(
    studentGradeLevels ?? null
  )

  const educationTrackOptions = useEducationTrackOptions()

  const oneEducationTrack = getByIndex(educationTrackOptions, 0)?.value || ('PRIMARY' as EducationTrack)

  const oneGradeLevel = getByIndex(studentGradeLevels, 0) || (0 as GradeLevel)

  const totalEducationTracks = settings?.educationTracks?.length || 0

  return (
    <Sheet.Tab
      value="semester"
      title="Semester"
      description="Semester Informationen zum Schüler"
    >
      <Sheet.Body>
        {totalEducationTracks >= 2 && (
          <Section.Root>
            <Section.Header title="Bildungsgänge" />
            <Section.Body>
              <form.AppField name="educationTracksPerSemester">
                {(field) => (
                  <SemesterField.Root gradeLevel={oneGradeLevel}
                    educationTrack={oneEducationTrack}
                  >
                    <SemesterField.Item
                      value={field.state.value}
                      label="Bildungsgang"
                      description="Wähle den Bildungsgang des Schülers"
                    >
                      {({ semesterId, value }) => (
                        <SelectInput
                          key={semesterId}
                          required
                          options={educationTrackOptions}
                          placeholder="Bildungsgang auswählen"
                          value={value}
                          onChange={(nextValue) => {
                            const nextEducationTrack =
                              nextValue[0] as EducationTrack

                            const semesterMap = new Map(
                              field.state.value.map((entry) => [
                                entry.semesterId,
                                entry.value,
                              ])
                            )

                            semesterMap.set(semesterId, nextEducationTrack)

                            const nextEducationTracksPerSemester = semesterMap
                              .entries()
                              .map(([sId, educationTrack]) => ({
                                semesterId: sId,
                                value: educationTrack,
                              }))

                            field.setValue(
                              Array.from(nextEducationTracksPerSemester)
                            )
                          }}
                        />
                      )}
                    </SemesterField.Item>
                  </SemesterField.Root>
                )}
              </form.AppField>
            </Section.Body>
          </Section.Root>
        )}

        <Section.Root>
          <Section.Header title="Klassen" />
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
        </Section.Root>

        <Section.Root>
          <Section.Header title="Unterrichtsgruppen" />
          <Section.Body>
            {subjectsWithTeachingGroups.map((curriculumItem) => {
              return (
                <FieldSet.Root
                  key={curriculumItem.curriculumItemId}
                  orientation="vertical"
                >
                  <FieldSet.Header>
                    <FieldSet.Title>
                      {curriculumItem.curriculumDisplayName}
                    </FieldSet.Title>
                    <FieldSet.Description>
                      Wähle die Unterrichtsgruppen des Schülers
                    </FieldSet.Description>
                  </FieldSet.Header>
                  <FieldSet.Content>
                    <form.AppField name="teachingGroups">
                      {(field) => {
                        const subjectIdsOfCurriculumItem =
                          curriculumItem.subjects.map((s) => s.id)

                        const valueOfCurriculumItem = field.state.value.filter(
                          (v) => {
                            const teachingGroup = teachingGroupMap.get(v.id)

                            if (!teachingGroup) {
                              return false
                            }

                            return subjectIdsOfCurriculumItem.includes(
                              teachingGroup.subjectId
                            )
                          }
                        )

                        return (
                          <TeachingGroupsPerSemesterSelector
                            value={valueOfCurriculumItem}
                            onChange={(nextValue) => {
                              field.setValue(nextValue)
                            }}
                            gradeLevels={studentGradeLevels}
                          />
                        )
                      }}
                    </form.AppField>
                  </FieldSet.Content>
                </FieldSet.Root>
              )
            })}
          </Section.Body>
        </Section.Root>
      </Sheet.Body>
      <Sheet.Footer form={form} />
    </Sheet.Tab>
  )
}
