import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import { createCourseConfigId } from '@repo/api/library/entites/course-config/group-config-id.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import { getSemesterOfGradeLevel } from '@repo/api/library/entites/semester/helper/get-by-gradelevel.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import { createStudentSubjectAssignmentId } from '@repo/api/library/entites/student-subject-assignment/subject-assignment.js'
import { STUDENT_SUBJECT_SEMESTER_GRADES_DEFAULTS } from '@repo/api/library/entites/student-subject-semester/grades.js'
import { createStudentSubjectSemesterId } from '@repo/api/library/entites/student-subject-semester/student-subject-semester-id.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import { createTeacherSubjectAssignmentId } from '@repo/api/library/entites/teacher-subject-assignment/teacher-subject-assignment.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import type { StudentSubjectAssignmentOutput } from '@repo/api/library/services/student-subject-assigments/dto/output.js'
import type { TeacherSubjectAssignmentListOutput } from '@repo/api/library/services/teacher-subject-assignment/dto/output.js'
import { FormWrapper } from '@repo/ui/components/form-wrapper.js'
import { Field } from '@repo/ui/components/forms/field/index.jsx'
import { TextInput } from '@repo/ui/components/forms/inputs/text.jsx'
import { Render } from '@repo/ui/components/render.jsx'
import { Section } from '@repo/ui/components/section.jsx'
import { useSelector } from '@tanstack/react-store'
import { useCallback, useMemo } from 'react'
import { unique } from 'remeda'
import {
  courseConfigCollection,
  createCourseConfigTransaction,
} from '@/api/db/course-config.js'
import {
  createStudentSubjectAssignmentTransaction,
  studentSubjectAssignmentCollection,
} from '@/api/db/student-subject-assignment.js'
import {
  createStudentSubjectSemesterTransaction,
  studentSubjectSemesterCollection,
} from '@/api/db/student-subject-semester.js'
import {
  createTeacherSubjectAssignmentTransaction,
  teacherSubjectAssignmentCollection,
} from '@/api/db/teacher-subject-assignment.js'
import {
  useActiveSchoolYear,
  useCourseConfig,
  useIsAdmin,
} from '@/api/queries.js'
import { useClassGroupHighestEducationTrack } from '@/api/use-education-track.js'
import { useAppForm } from '@/components/forms/form.jsx'
import { StudentsPerSemesterSelector } from '@/components/semester-assignment/components/students-semester-selector.jsx'
import { TeacherPerSemesterSelector } from '@/components/semester-assignment/components/teacher-semester-selector.jsx'
import {
  useStudentsPerSemesterOfTeachingGroup,
  useTeachersPerSemesterOfCourse,
} from '@/components/semester-assignment/initial-value-hooks.js'
import { getSemesterDisplayName } from '@/features/documents/helper.js'
import { useUnsavedChangesGuard } from '@/hooks/use-unsafed-changes-guard.jsx'
import {
  useCourseConfigEntityQueries,
  useStudentsAchievementLevelQueries,
} from './hooks.js'
import {
  StudentsAchievementLevelPicker,
  type StudentsAchievementLevelPickerValue,
} from './students-achivement-level-picker.jsx'

interface CourseConfigProps {
  subjectId: Subject['id']
  classGroupId: ClassGroup['id'] | null
  teachingGroupId: TeachingGroup['id'] | null
  onClose: () => void
}

export const CourseConfig = ({
  subjectId,
  classGroupId,
  teachingGroupId,
  onClose,
}: CourseConfigProps) => {
  const activeSchoolYear = useActiveSchoolYear()
  const isAdmin = useIsAdmin()

  const { subject, teachingGroup } = useCourseConfigEntityQueries({
    subjectId,
    teachingGroupId,
  })

  const { data: courseConfig } = useCourseConfig({
    groupId: teachingGroupId || classGroupId || ('' as ClassGroup['id']),
    schoolYearId: activeSchoolYear.schoolYearId,
    subjectId,
    type: teachingGroupId ? 'teachingGroup' : 'classGroup',
  })

  const teachersPerSemester = useTeachersPerSemesterOfCourse(
    subjectId,
    classGroupId,
    teachingGroupId,
    activeSchoolYear.schoolYearId
  )

  const studentsPerSemester = useStudentsPerSemesterOfTeachingGroup(
    teachingGroupId || ('' as TeachingGroup['id']),
    activeSchoolYear.schoolYearId
  )

  const selectedStudentIds = useMemo(
    () =>
      unique(
        studentsPerSemester
          .filter((student) => student.semesterIds.length > 0)
          .map((student) => student.id)
      ),
    [studentsPerSemester]
  )

  const {
    studentsOfGroup: defaultStudentsOfGroup,
    studentSubjectSemesters: defaultStudentSubjectSemesters,
  } = useStudentsAchievementLevelQueries({
    classGroupId,
    schoolYearId: activeSchoolYear.schoolYearId,
    semesters: activeSchoolYear.semesters,
    studentIdsOfTeachingGroup: selectedStudentIds,
    subjectId,
  })

  const initialStudentAchievementLevels = useMemo(() => {
    return Object.fromEntries(
      defaultStudentsOfGroup.map(({ student }) => [
        student.id,
        Object.fromEntries(
          activeSchoolYear.semesters.map((semester) => {
            const achievementLevel = defaultStudentSubjectSemesters.find(
              (entry) =>
                entry.studentId === student.id &&
                entry.semesterId === semester.id
            )?.achievementLevel

            return [semester.id, achievementLevel ?? null]
          })
        ),
      ])
    )
  }, [
    activeSchoolYear.semesters,
    defaultStudentSubjectSemesters,
    defaultStudentsOfGroup,
  ])

  const form = useAppForm({
    defaultValues: {
      settings: {
        epochalSemesterId: courseConfig?.settings.epochalSemesterId || null,
        isCancelled: courseConfig?.settings.cancelled || false,
        semesterDescriptions: courseConfig?.settings.semesterDescriptions || {},
      },
      students: studentsPerSemester,
      studentsAchievementLevel: {
        enabledAchievementLevel:
          courseConfig?.settings.enabledAchievementLevel ?? false,
        studentAchievementLevels: initialStudentAchievementLevels,
      } as StudentsAchievementLevelPickerValue,
      teachers: teachersPerSemester,
    },
    onSubmit: async ({ value }) => {
      const isTeachingGroup = !!teachingGroupId
      const type = isTeachingGroup ? 'teachingGroup' : 'classGroup'
      const groupId = isTeachingGroup ? teachingGroupId : classGroupId

      if (!subjectId || !subject || !groupId) {
        return
      }

      const courseConfigTx = createCourseConfigTransaction()

      const upsertCourseConfigTx = courseConfigTx.mutate(() => {
        if (!isAdmin) {
          return
        }

        const id = createCourseConfigId({
          groupId,
          schoolYearId: activeSchoolYear.schoolYearId,
          subjectId,
          type,
        })

        if (courseConfigCollection.has(id)) {
          courseConfigCollection.update(id, (draft) => {
            draft.settings.semesterDescriptions =
              value.settings.semesterDescriptions
            draft.settings.cancelled = value.settings.isCancelled || false
            draft.settings.epochalSemesterId =
              value.settings.epochalSemesterId || null
            draft.settings.enabledAchievementLevel =
              value.studentsAchievementLevel.enabledAchievementLevel
            draft.updatedAt = new Date().toISOString()
          })
        } else {
          courseConfigCollection.insert({
            classGroupId: isTeachingGroup ? null : classGroupId,
            id,
            schoolYearId: activeSchoolYear.schoolYearId,
            settings: {
              cancelled: value.settings.isCancelled || false,
              enabledAchievementLevel:
                value.studentsAchievementLevel.enabledAchievementLevel,
              epochalSemesterId: value.settings.epochalSemesterId || null,
              semesterDescriptions: value.settings.semesterDescriptions || {},
            },
            subjectId,
            teachingGroupId: isTeachingGroup ? teachingGroupId : null,
            updatedAt: new Date().toISOString(),
          })
        }
      })

      const teacherTx = createTeacherSubjectAssignmentTransaction()

      const upsertTeacherSubjectAssignmentTx = teacherTx.mutate(() => {
        if (!isAdmin) {
          return
        }

        const nextTeacherSubjectAssignments = value.teachers.reduce(
          (acc, t) => {
            t.semesterIds.forEach((semesterId) => {
              const id = createTeacherSubjectAssignmentId({
                groupId,
                semesterId,
                subjectId,
                teacherId: t.id,
                type,
              })

              acc.set(id, {
                classGroupId: isTeachingGroup ? null : classGroupId,
                id,
                schoolYearId: activeSchoolYear.schoolYearId,
                semesterId,
                subjectId,
                teacherId: t.id,
                teachingGroupId: isTeachingGroup ? teachingGroupId : null,
              } as TeacherSubjectAssignmentListOutput)
            })

            return acc
          },
          new Map<
            TeacherSubjectAssignmentListOutput['id'],
            TeacherSubjectAssignmentListOutput
          >()
        )

        // delete all teacher subject assignments that are not in the nextTeacherSubjectAssignmentIds

        Array.from(teacherSubjectAssignmentCollection.values())
          .filter(
            (assignment) =>
              assignment.subjectId === subjectId &&
              assignment.schoolYearId === activeSchoolYear.schoolYearId &&
              assignment.classGroupId === classGroupId &&
              assignment.teachingGroupId === teachingGroupId
          )
          .forEach((teacherSubjectAssignment) => {
            if (
              !nextTeacherSubjectAssignments.has(teacherSubjectAssignment.id)
            ) {
              teacherSubjectAssignmentCollection.delete(
                teacherSubjectAssignment.id
              )
            }
          })

        nextTeacherSubjectAssignments.forEach((assignment) => {
          if (teacherSubjectAssignmentCollection.has(assignment.id)) {
            return
          }

          teacherSubjectAssignmentCollection.insert(assignment)
        })
      })

      const upsertCourseConfigTxResult = await upsertCourseConfigTx.commit()
      const upsertTeacherSubjectAssignmentTxResult =
        await upsertTeacherSubjectAssignmentTx.commit()

      const nextStudentSubjectAssignments = value.students.reduce((acc, s) => {
        s.semesterIds.forEach((semesterId) => {
          const id = createStudentSubjectAssignmentId({
            curriculumItemId: subject.curriculumItemId,
            semesterId,
            studentId: s.id,
          })

          acc.set(id, {
            curriculumItemId: subject.curriculumItemId,
            id,
            schoolYearId: activeSchoolYear.schoolYearId,
            semesterId,
            studentId: s.id,
            subjectId,
            teachingGroupId,
          } satisfies StudentSubjectAssignmentOutput)
        })
        return acc
      }, new Map<
        StudentSubjectAssignmentOutput['id'],
        StudentSubjectAssignmentOutput
      >())

      const studentSubjectAssignmentTx =
        createStudentSubjectAssignmentTransaction()

      const upsertStudentSubjectAssignmentTx =
        studentSubjectAssignmentTx.mutate(() => {
          if (!teachingGroup) {
            // we cannot update students of a classGroup here
            return
          }

          Array.from(studentSubjectAssignmentCollection.values())
            .filter(
              (assignment) =>
                assignment.curriculumItemId === subject.curriculumItemId &&
                assignment.subjectId === subjectId &&
                assignment.schoolYearId === activeSchoolYear.schoolYearId &&
                assignment.teachingGroupId === teachingGroupId
            )
            .forEach((studentSubjectAssignment) => {
              const isRemoved = !nextStudentSubjectAssignments.has(
                studentSubjectAssignment.id
              )

              if (isRemoved) {
                studentSubjectAssignmentCollection.update(
                  studentSubjectAssignment.id,
                  (draft) => {
                    draft.teachingGroupId = null
                  }
                )
              }
            })

          Array.from(nextStudentSubjectAssignments.values()).forEach(
            (assignment) => {
              if (!studentSubjectAssignmentCollection.has(assignment.id)) {
                studentSubjectAssignmentCollection.insert(assignment)
              } else {
                studentSubjectAssignmentCollection.update(
                  assignment.id,
                  (draft) => {
                    draft.subjectId = assignment.subjectId
                    draft.teachingGroupId = teachingGroupId
                  }
                )
              }
            }
          )
        })

      const upsertStudentSubjectAssignmentTxResult =
        await upsertStudentSubjectAssignmentTx.commit()

      const studentSubjectSemesterTx = createStudentSubjectSemesterTransaction()

      const upsertStudentSubjectSemesterTx = studentSubjectSemesterTx.mutate(
        () => {
          const groupAssignments: Array<{
            semesterId: Semester['id']
            studentId: Student['id']
          }> = teachingGroup
              ? Array.from(nextStudentSubjectAssignments.values()).map(
                (assignment) => ({
                  semesterId: assignment.semesterId,
                  studentId: assignment.studentId,
                })
              )
              : defaultStudentsOfGroup.flatMap((student) => {
                return {
                  semesterId: student.semester.semesterId,
                  studentId: student.student.id,
                }
              })

          groupAssignments.forEach((assignment) => {
            const hasAchievementLevel =
              value.studentsAchievementLevel.enabledAchievementLevel

            const studentAchievementLevel = !hasAchievementLevel
              ? null
              : value.studentsAchievementLevel.studentAchievementLevels?.[
              assignment.studentId
              ]?.[assignment.semesterId] || null

            const studentSubjectSemesterId = createStudentSubjectSemesterId({
              semesterId: assignment.semesterId,
              studentId: assignment.studentId,
              subjectId,
            })

            if (
              !studentSubjectSemesterCollection.has(studentSubjectSemesterId)
            ) {
              studentSubjectSemesterCollection.insert({
                achievementLevel: studentAchievementLevel,
                grades: { ...STUDENT_SUBJECT_SEMESTER_GRADES_DEFAULTS },
                id: studentSubjectSemesterId,
                semesterId: assignment.semesterId,
                studentId: assignment.studentId,
                subjectId,
                updatedAt: new Date().toISOString(),
              })
            } else {
              studentSubjectSemesterCollection.update(
                studentSubjectSemesterId,
                (draft) => {
                  draft.achievementLevel = studentAchievementLevel
                }
              )
            }
          })
        }
      )

      const upsertStudentSubjectSemesterTxResult =
        await upsertStudentSubjectSemesterTx.commit()

      await Promise.all([
        upsertTeacherSubjectAssignmentTxResult.when('settled'),
        upsertStudentSubjectAssignmentTxResult.when('settled'),
        upsertCourseConfigTxResult.when('settled'),
        upsertStudentSubjectSemesterTxResult.when('settled'),
      ])
      form.reset()
    },
  })

  useUnsavedChangesGuard({
    disabled: form.store.state.isDefaultValue,
    onDiscard: () => {
      form.reset()
    },
    onSave: () => {
      form.handleSubmit()
    },
    shouldBlockFn: () => !form.state.isDefaultValue,
  })

  const handleClose = useCallback(() => {
    onClose?.()
    form.reset()
  }, [form, onClose])

  const hasChanges = useSelector(form.store, (s) => !s.isDefaultValue)

  const studentIdsOfTeachingGroup = useSelector(form.store, (s) =>
    unique(
      s.values.students
        .filter((std) => std.semesterIds.length > 0)
        .map((sem) => sem.id)
    )
  )

  const { studentsOfGroup, studentSubjectSemesters } =
    useStudentsAchievementLevelQueries({
      classGroupId,
      schoolYearId: activeSchoolYear.schoolYearId,
      semesters: activeSchoolYear.semesters,
      studentIdsOfTeachingGroup,
      subjectId,
    })

  const gradeLevels = useMemo(
    () => teachingGroup?.gradeLevels ?? ([] as GradeLevel[]),
    [teachingGroup?.gradeLevels]
  )

  const highestEducationTrack =
    useClassGroupHighestEducationTrack(activeSchoolYear.schoolYearId).get(
      classGroupId || ('' as ClassGroup['id'])
    ) || 'GYMNASIAL'

  const highestGradeLevel = useMemo(
    () => (gradeLevels.length > 0 ? Math.max(...gradeLevels) : 0) as GradeLevel,
    [gradeLevels]
  )

  const semesterOptions = useMemo(
    () =>
      activeSchoolYear.semesters
        .map((s) =>
          getSemesterOfGradeLevel({
            educationTrack: highestEducationTrack,
            gradeLevel: highestGradeLevel,
            semester: s,
          })
        )
        .map((s) => ({
          label: s.displayName,
          value: s.id,
        })),
    [activeSchoolYear.semesters, highestGradeLevel, highestEducationTrack]
  )

  const onlyGymEducationTrack = useMemo(() => {
    return (
      studentsOfGroup.length === 0 ||
      studentsOfGroup.every(
        (s) => s.semester.config.educationTrack === 'GYMNASIAL'
      )
    )
  }, [studentsOfGroup])

  return (
    <FormWrapper.Root className="h-full overflow-hidden">
      <FormWrapper.Content className="h-full overflow-hidden" scrollable>
        <Render if={isAdmin}>
          <Section.Root>
            <Section.Body>
              <form.AppField name="settings.isCancelled">
                {(field) => (
                  <field.Switch
                    label="Kurs nicht erteilt"
                    description="Wenn der Kurs nicht erteilen werden konnte"
                  />
                )}
              </form.AppField>
              <form.AppField name="settings.epochalSemesterId">
                {(field) => (
                  <field.Select
                    label="Epochaler Unterricht"
                    description="Das Halbjahr, in dem der Kurs epochal unterrichtet wird."
                    options={semesterOptions}
                    placeholder="nicht epochal"
                  />
                )}
              </form.AppField>

              <form.Field name="settings.semesterDescriptions">
                {(field) => {
                  return (
                    <Field.Root orientation="vertical">
                      <Field.Content>
                        <Field.Label>
                          Themen
                        </Field.Label>
                        <Field.Description>
                          Die Themen-Beschreibung der Halbjahre für die Abitur-Zeugnisse
                        </Field.Description>
                      </Field.Content>
                      <Field.Input className="flex flex-col gap-4">
                        {activeSchoolYear.semesters.map((semester) => {
                          return (
                            <div
                              key={semester.id}
                              className="flex items-center gap-2"
                            >
                              <div className="w-30 flex-nowrap text-sm">
                                {getSemesterDisplayName({
                                  educationTrack: highestEducationTrack,
                                  gradeLevel: highestGradeLevel,
                                  semester,
                                })}
                              </div>
                              <TextInput
                                id={`semester-description-${semester.id}`}
                                value={field.state.value[semester.id] || ''}
                                onChange={(nextValue) => {
                                  field.setValue({
                                    ...field.state.value,
                                    [semester.id]: nextValue,
                                  })
                                }}
                                className="w-full"
                              />
                            </div>
                          )
                        })}
                      </Field.Input>
                    </Field.Root>
                  )
                }}
              </form.Field>
            </Section.Body>
          </Section.Root>
        </Render>

        <Render if={isAdmin}>
          <Section.Root>
            <Section.Body>
              <form.AppField name="teachers">
                {(field) => (
                  <TeacherPerSemesterSelector
                    gradeLevelofSemester={highestGradeLevel}
                    value={field.state.value}
                    onChange={(nextValue) => {
                      field.setValue(nextValue)
                    }}
                  />
                )}
              </form.AppField>
            </Section.Body>
          </Section.Root>
        </Render>

        {teachingGroupId && (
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
        )}

        <Render if={!onlyGymEducationTrack}>
          <Section.Root>
            <Section.Body>
              <form.Field name="studentsAchievementLevel">
                {(field) => (
                  <StudentsAchievementLevelPicker
                    value={field.state.value}
                    onChange={(nextValue) => {
                      field.setValue(nextValue)
                    }}
                    semesters={activeSchoolYear.semesters}
                    studentsOfGroup={studentsOfGroup}
                    studentSubjectSemesters={studentSubjectSemesters}
                  />
                )}
              </form.Field>
            </Section.Body>
          </Section.Root>
        </Render>
      </FormWrapper.Content>

      <FormWrapper.Footer
        hasChanges={hasChanges}
        onSave={async (close) => {
          await form.handleSubmit()
          if (close) {
            handleClose()
          }
        }}
        onDiscard={async () => {
          await form.reset()
        }}
      />
    </FormWrapper.Root>
  )
}
