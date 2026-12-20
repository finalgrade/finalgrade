import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import {
  type AchievementLevel,
  AchievementLevelSchema,
  type StudentSubjectSemester,
} from '@repo/api/library/entites/student-subject-semester/student-subject-semester.js'
import type { SemesterOutput } from '@repo/api/library/services/semesters/dto/output.js'
import type { StudentSemesterOutput } from '@repo/api/library/services/student-semester/dto/output.js'
import type { StudentSubjectSemesterOutput } from '@repo/api/library/services/student-subject-semester/dto/output.js'
import { SwitchField } from '@repo/ui/components/forms/fields/switch.jsx'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.jsx'
import { Render } from '@repo/ui/components/render.jsx'
import { tw } from '@repo/ui/lib/tw.js'
import { type FC, useEffect, useMemo, useState } from 'react'
import { first } from 'remeda'
import { getSemesterDisplayName } from '@/features/documents/helper.js'
import type { StudentsOfGroup } from './hooks.js'

const ACHIEVEMENT_LEVEL_OPTIONS = [
  { label: 'Grundlegend', value: 'basic' },
  { label: 'Erweitert', value: 'extended' },
] as const satisfies { label: string; value: AchievementLevel }[]

const TH_CLASSNAME = tw(
  'py-2 text-left text-sm font-normal text-gray-500 uppercase'
)

export interface StudentsAchievementLevelPickerValue {
  enabledAchievementLevel: boolean
  studentAchievementLevels: Record<
    Student['id'],
    Record<
      StudentSubjectSemester['semesterId'],
      StudentSubjectSemester['achievementLevel']
    >
  >
}

export interface StudentsAchievementLevelPickerProps {
  value: StudentsAchievementLevelPickerValue
  onChange: (value: StudentsAchievementLevelPickerValue) => void
  semesters: SemesterOutput[]
  studentsOfGroup: StudentsOfGroup
  studentSubjectSemesters: StudentSubjectSemesterOutput[]
}

export const StudentsAchievementLevelPicker: FC<
  StudentsAchievementLevelPickerProps
> = ({
  value,
  onChange,
  semesters,
  studentsOfGroup,
  studentSubjectSemesters,
}) => {
    const studentSubjectSemestersByStudentId = useMemo(() => {
      const map = new Map<Student['id'], StudentSubjectSemesterOutput[]>()

      studentSubjectSemesters.forEach((s) => {
        map.getOrInsert(s.studentId, []).push(s)
      })

      return map
    }, [studentSubjectSemesters])

    const [editSemesterSeparately, setEditSemesterSeparately] = useState(false)

    useEffect(() => {
      const someStudentHasDifferentAchievementLevels = Object.values(
        value.studentAchievementLevels
      ).some((studentLevels) => {
        const achievementLevels = Object.values(studentLevels)

        return (
          achievementLevels.length > 0 &&
          !achievementLevels.every((level) => level === achievementLevels[0])
        )
      })

      if (someStudentHasDifferentAchievementLevels) {
        // eslint-disable-next-line @eslint-react/set-state-in-effect
        setEditSemesterSeparately(true)
      }
    }, [
      value.studentAchievementLevels,
      studentsOfGroup,
      studentSubjectSemestersByStudentId,
      editSemesterSeparately,
    ])

    const studentsOfGroupByStudentId = useMemo(() => {
      const map = new Map<
        Student['id'],
        {
          student: {
            id: Student['id']
            firstName: Student['firstName']
            lastName: Student['lastName']
          }
          classGroup: {
            classGroupId: ClassGroup['id']
            gradeLevel: GradeLevel
          }
          semesters: StudentSemesterOutput[]
        }
      >()

      studentsOfGroup.forEach((s) => {
        map
          .getOrInsert(s.student.id, {
            classGroup: {
              classGroupId: s.classGroup.id,
              gradeLevel: s.classGroup.gradeLevel,
            },
            semesters: [],
            student: {
              firstName: s.student.firstName,
              id: s.student.id,
              lastName: s.student.lastName,
            },
          })
          .semesters.push(s.semester)
      })

      return Array.from(map.values())
    }, [studentsOfGroup])

    const mainGradeLevel: GradeLevel = useMemo(() => {
      return first(studentsOfGroup)?.classGroup?.gradeLevel ?? (0 as GradeLevel)
    }, [studentsOfGroup])

    const mainEducationTrack: EducationTrack = useMemo(() => {
      return first(studentsOfGroup)?.semester?.config?.educationTrack ?? 'PRIMARY'
    }, [studentsOfGroup])

    const handleValueChange = (
      input: Partial<StudentsAchievementLevelPickerValue>
    ) => {
      const studentAchievementLevels = new Map<
        Student['id'],
        Map<
          StudentSubjectSemester['semesterId'],
          StudentSubjectSemester['achievementLevel']
        >
      >()

      const enabled =
        input.enabledAchievementLevel ?? value.enabledAchievementLevel

      studentsOfGroupByStudentId.forEach(({ student }) => {
        const studentEntry = studentAchievementLevels.getOrInsert(
          student.id,
          new Map()
        )

        const currentStudentSubjectSemesters =
          studentSubjectSemestersByStudentId.get(student.id)

        semesters.forEach((semester) => {
          const studentSubjectSemester = currentStudentSubjectSemesters?.find(
            (s) => s.semesterId === semester.id
          )

          const studentSemester = studentsOfGroupByStudentId
            .find((s) => s.student.id === student.id)
            ?.semesters.find((se) => se.semesterId === semester.id)

          const fallbackAchievementLevel =
            studentSemester?.config.educationTrack === 'GYMNASIAL'
              ? 'extended'
              : 'basic'

          const inputValue =
            input.studentAchievementLevels?.[student.id]?.[semester.id]

          const currentFormValue =
            value.studentAchievementLevels?.[student.id]?.[semester.id]

          const currentStoredValue = studentSubjectSemester?.achievementLevel

          if (!enabled) {
            studentEntry.set(semester.id, currentFormValue)
            return
          }

          studentEntry.set(
            semester.id,
            inputValue ??
            currentFormValue ??
            (currentStoredValue || fallbackAchievementLevel)
          )
        })
      })

      onChange({
        enabledAchievementLevel:
          input.enabledAchievementLevel ?? value.enabledAchievementLevel,
        studentAchievementLevels: Object.fromEntries(
          Array.from(studentAchievementLevels.entries()).map(
            ([studentId, map]) => [studentId, Object.fromEntries(map.entries())]
          )
        ),
      })
    }

    return (
      <>
        <SwitchField
          id="achievementLevel"
          value={value.enabledAchievementLevel}
          onChange={(next) => {
            handleValueChange({
              enabledAchievementLevel: next,
            })
          }}
          label="Niveau-Differenzierung"
          description="Der Kurs wird auf unterschiedlichen Anforderungsniveaus unterrichtet (grundlegendes und erweitertes Niveau)."
        />

        <Render if={value.enabledAchievementLevel}>
          <SwitchField
            id="editSemesterSeparately"
            label="Semester separat bearbeiten"
            description="Die Niveau-Differenzierung wird für jedes Semester separat festgelegt."
            value={editSemesterSeparately}
            onChange={(next) => {
              setEditSemesterSeparately(next)
            }}
          />

          <table className="mt-4">
            <thead>
              <tr className="">
                <th className={TH_CLASSNAME}>Schüler</th>
                {!editSemesterSeparately && (
                  <th className={TH_CLASSNAME}>Schuljahr</th>
                )}

                {editSemesterSeparately &&
                  semesters.map((semester) => (
                    <th key={semester.id} className={TH_CLASSNAME}>
                      {getSemesterDisplayName({
                        educationTrack: mainEducationTrack,
                        gradeLevel: mainGradeLevel,
                        semester,
                      })}
                    </th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {studentsOfGroupByStudentId.map(({ student }) => (
                <tr key={student.id} className="">
                  <td className="w-full">
                    <div>
                      <div className="font-medium">{student.firstName}</div>
                      <div className="text-gray-500">{student.lastName}</div>
                    </div>
                  </td>

                  {semesters.map((semester) => {
                    return (
                      <td
                        key={`${semester.id}_${student.id}`}
                        className={tw(
                          'px-1 py-2',
                          !editSemesterSeparately &&
                          semester.index > 0 &&
                          'hidden'
                        )}
                      >
                        <SelectInput
                          placeholder="Niveau auswählen"
                          options={ACHIEVEMENT_LEVEL_OPTIONS}
                          required
                          className="w-full"
                          value={
                            value.studentAchievementLevels[student.id]?.[
                            semester.id
                            ] ?? null
                          }
                          onChange={([achievementLevel]) => {
                            const nextAchievementLevel =
                              AchievementLevelSchema.nullable()
                                .catch(null)
                                .parse(achievementLevel)

                            if (editSemesterSeparately) {
                              handleValueChange({
                                studentAchievementLevels: {
                                  [student.id]: {
                                    [semester.id]: nextAchievementLevel,
                                  },
                                },
                              })
                              return
                            }

                            handleValueChange({
                              studentAchievementLevels: {
                                [student.id]: Object.fromEntries(
                                  semesters.map((s) => [
                                    s.id,
                                    nextAchievementLevel,
                                  ])
                                ),
                              },
                            })
                          }}
                        />
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Render>
      </>
    )
  }
