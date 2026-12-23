import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import {
  EDUCATION_TRACK_DISPLAY_NAMES,
  type EducationTrack,
} from '@repo/api/library/entites/settings/education-tracks.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import type { ClassGroupOutput } from '@repo/api/library/services/group/dto/output.js'
import type { CreateSchoolYearInput } from '@repo/api/library/services/school-year/dto/input.js'
import { createSchoolYearDisplayName } from '@repo/api/library/services/school-year/helper.js'
import type { StudentOutput } from '@repo/api/library/services/student/dto/output.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { Button } from '@repo/ui/components/button.jsx'
import { Dialog } from '@repo/ui/components/dialog/index.js'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.jsx'
import { Switch } from '@repo/ui/components/forms/inputs/switch.jsx'
import { IconButton } from '@repo/ui/components/icon-button.jsx'
import { Panel } from '@repo/ui/components/panel.jsx'
import { Render } from '@repo/ui/components/render.jsx'
import { Section } from '@repo/ui/components/section.jsx'
import { createNanoId } from '@repo/utils'
import { useNavigate } from '@tanstack/react-router'
import { useSelector } from '@tanstack/react-store'
import { produce } from 'immer'
import { useMemo } from 'react'
import { PiPlus, PiX } from 'react-icons/pi'
import { trpc } from '@/api/adapters/trpc.js'
import { semesterCollection } from '@/api/db/semester.js'
import { updateSessionPreferences } from '@/api/db/session-preferences.js'
import { useActiveSchoolYear, useClassGroups } from '@/api/queries.jsx'
import { useAppForm } from '@/components/forms/form.jsx'
import { MultiSemesterInput } from '@/components/forms/inputs/semester-input-multi.jsx'
import type { SemesterInputValue } from '@/components/forms/inputs/semester-input-single.jsx'
import { Header } from '@/components/header.jsx'
import { queryClient } from '@/provider/query.jsx'
import { createSchoolYearSemester } from './helper.js'
import { useNextSchoolYearCheck, useNotPromotedStudents } from './hooks.js'
import { useCreateSchoolYearDialog } from './use-dialog.js'

interface ClassGroupOption {
  value: ClassGroup['id']
  gradeLevel: GradeLevel
  label: string
}

export const CreateSchoolYearDialog = () => {
  const isOpen = useCreateSchoolYearDialog((s) => s.isOpen)

  const activeSchoolYear = useActiveSchoolYear()
  const settings = activeSchoolYear.semesters.toSorted((a, b) =>
    b.endsAt.localeCompare(a.endsAt)
  )[0]?.settings

  const nextSchoolYearCheck = useNextSchoolYearCheck()
  const targetSchoolYearId = nextSchoolYearCheck.nextSchoolYearId

  const { data: students = [] } = useNotPromotedStudents()

  const navigate = useNavigate()

  const defaultSemesters: SemesterInputValue[] = useMemo(() => {
    return createSchoolYearSemester(targetSchoolYearId).map(
      (s, index) =>
        ({
          dateOfReportIssue: s.dateOfReportIssue,
          displayName: '',
          endsAt: s.endsAt,
          existing: false,
          gradeLevelConfigByTrack: {},
          id: s.id,
          index,
          startsAt: s.startsAt,
        }) satisfies SemesterInputValue
    )
  }, [targetSchoolYearId])

  const form = useAppForm({
    defaultValues: {
      enableCopyClassGroupTeachers: true,
      enableCopyTeachingGroups: false,
      newClassGroups: {} as Record<EducationTrack, ClassGroup['id'][]>,
      semesters: defaultSemesters,
      studentsWithChanges: students.map((s) => ({
        classGroupId: s.studentSemester.classGroupId || null,
        isLeaving: false,
        newClassGroupId: null,
        studentId: s.student.id,
      })) as CreateSchoolYearInput['studentsWithChanges'],
    },

    onSubmit: async ({ value }) => {
      try {
        if (!settings) {
          throw new Error('School year settings not found.')
        }

        await trpc.schoolYears.create.mutate({
          enableCopyClassGroupTeachers: value.enableCopyClassGroupTeachers,
          enableCopyTeachingGroups: value.enableCopyTeachingGroups,
          newClassGroups: Object.entries(value.newClassGroups).flatMap(
            ([key, classGroupIds]) =>
              classGroupIds.map((id, index) => ({
                educationTrack: key as EducationTrack,
                id,
                index,
              }))
          ),
          semesters: value.semesters.map((s) => ({
            dateOfReportIssue: s.dateOfReportIssue,
            displayName: s.displayName || '',
            endsAt: s.endsAt || '',
            gradeLevelConfigByTrack: s.gradeLevelConfigByTrack,
            id: s.id,
            schoolYearId: targetSchoolYearId,
            settings,
            startsAt: s.startsAt || '',
          })),
          studentsWithChanges: value.studentsWithChanges,
        })

        await semesterCollection.utils.refetch()

        updateSessionPreferences(() => {
          return {
            activeSchoolYearId: targetSchoolYearId,
          }
        })

        // avoid stale search params on some routes, e.g. documents view
        navigate({
          to: '/',
        })

        // Invalidate all queries
        queryClient.invalidateQueries()

        closeDialog()
      } catch (err) {
        showAlertDialog({
          description: (err as Error).message,
          title: 'Fehler beim Anlegen des Schuljahres',
        })
      }
    },
  })

  const hasChanges = useSelector(form.store, (s) => !s.isDefaultValue)

  const closeDialog = () => {
    useCreateSchoolYearDialog.setState({ isOpen: false })
    form.reset()
  }

  const { data: classGroups = [] } = useClassGroups()

  const studentMap = useMemo(() => {
    const map = new Map<
      Student['id'],
      {
        student: StudentOutput
        classGroup: ClassGroupOutput | null
      }
    >()

    const classGroupMap = new Map<ClassGroupOutput['id'], ClassGroupOutput>()

    classGroups.forEach((classGroup) => {
      classGroupMap.set(classGroup.id, classGroup)
    })

    students.forEach(({ studentSemester, student }) => {
      const classGroup = studentSemester.classGroupId
        ? classGroupMap.get(studentSemester.classGroupId)
        : null

      map.set(student.id, {
        classGroup: classGroup || null,
        student,
      })
    })

    return map
  }, [classGroups, students])

  const newClassGroupOptions = useSelector(form.store, (s) => {
    return Object.entries(s.values.newClassGroups).flatMap(
      ([, classGroupIds]) =>
        classGroupIds.map(
          (id, index) =>
            ({
              gradeLevel: settings?.minGradeLevel || (0 as GradeLevel),
              label: createClassGroupDisplayName({
                gradeLevel: settings?.minGradeLevel || (0 as GradeLevel),
                index,
              }),
              value: id,
            }) satisfies ClassGroupOption
        )
    )
  })

  const classGroupOptions: ClassGroupOption[] = useMemo(() => {
    return classGroups
      .map((classGroup) => {
        const gradeLevel = (classGroup.gradeLevel + 1) as GradeLevel
        return {
          gradeLevel,
          label: createClassGroupDisplayName({
            gradeLevel,
            index: classGroup.index,
          }),
          value: classGroup.id,
        } satisfies ClassGroupOption
      })
      .concat(newClassGroupOptions)
      .sort((a, b) => a.label.localeCompare(b.label))
  }, [classGroups, newClassGroupOptions])

  return (
    <Dialog.Root
      isOpen={isOpen}
      onOpenChange={(_isOpen) => {
        if (_isOpen === false && hasChanges) {
          showAlertDialog({
            description: 'Möchten Sie die Änderungen wirklich verwerfen?',
            onConfirm: async () => {
              await form.handleSubmit()
            },
            onDiscard: () => {
              closeDialog()
            },
            title: 'Änderungen verwerfen?',
          })
          return
        }

        if (_isOpen === false) {
          closeDialog()
        }
      }}
    >
      <Dialog.Overlay>
        <Dialog.Content size="full" className="max-w-160">
          <Panel.Root className="h-full overflow-hidden">
            <Panel.Header className="space-y-4 border-b border-gray-200 p-4">
              <Header.Root>
                <Header.Row>
                  <Header.Items>
                    <Dialog.Title asChild>
                      <Header.Title>
                        {createSchoolYearDisplayName(targetSchoolYearId, [])}{' '}
                        anlegen
                      </Header.Title>
                    </Dialog.Title>
                    <Dialog.Description className="sr-only">
                      Neues Schuljahr anlegen
                    </Dialog.Description>
                  </Header.Items>

                  <Header.Items>
                    <Dialog.Close />
                  </Header.Items>
                </Header.Row>
              </Header.Root>
            </Panel.Header>

            <Panel.Content>
              <Render if={nextSchoolYearCheck.existing}>
                <div className="p-4">
                  <div className="mb-4 bg-amber-100 p-4 text-amber-800">
                    Das Schuljahr{' '}
                    {createSchoolYearDisplayName(targetSchoolYearId, [])}{' '}
                    existiert bereits.
                  </div>
                </div>
              </Render>

              <Render if={!nextSchoolYearCheck.existing}>
                <Section.Root>
                  <Section.Header title="Schuljahr" />
                  <Section.Body>
                    <form.AppField name="enableCopyClassGroupTeachers">
                      {(field) => (
                        <field.Switch
                          label="Klassenlehrer kopieren"
                          description="Kopiert die Klassenlehrer der Klassen in das neue Schuljahr."
                        />
                      )}
                    </form.AppField>
                    <form.AppField name="enableCopyTeachingGroups">
                      {(field) => (
                        <field.Switch
                          label="Kursgruppen kopieren"
                          description="Kopiert die Kursgruppen in das neue Schuljahr."
                        />
                      )}
                    </form.AppField>
                  </Section.Body>
                </Section.Root>

                <Section.Root>
                  <Section.Header title="Halbjahre">
                    <IconButton
                      label={'Halbjahr hinzufügen'}
                      onClick={() => {
                        const semesters = form.getFieldValue('semesters')
                        const nextSemester: SemesterInputValue = {
                          dateOfReportIssue: null,
                          displayName: '',
                          endsAt: '',
                          existing: false,
                          gradeLevelConfigByTrack: {},
                          id: createNanoId(),
                          index: semesters.length,
                          startsAt: '',
                        }
                        form.setFieldValue('semesters', [
                          ...semesters,
                          nextSemester,
                        ])
                      }}
                    >
                      <PiPlus />
                    </IconButton>
                  </Section.Header>
                  <Section.Body>
                    <form.AppField name="semesters">
                      {(field) => (
                        <MultiSemesterInput
                          value={field.state.value}
                          onChange={(nextValue) => {
                            field.setValue(nextValue)
                          }}
                        />
                      )}
                    </form.AppField>
                  </Section.Body>
                </Section.Root>

                <Section.Root>
                  <Section.Header title="Neue Klassen" />
                  <Section.Body>
                    <form.AppField name="newClassGroups">
                      {(field) => {
                        return (
                          <ul className="space-y-4">
                            {settings?.educationTracks.map((educationTrack) => {
                              const educationTrackDisplayName =
                                EDUCATION_TRACK_DISPLAY_NAMES[educationTrack]

                              return (
                                <li key={educationTrack}>
                                  <div className="mb-2 flex items-center justify-between gap-2">
                                    <h4>{educationTrackDisplayName}</h4>
                                    <IconButton
                                      label={'Klasse hinzufügen'}
                                      onClick={() => {
                                        if (
                                          !settings?.educationTracks?.length
                                        ) {
                                          return
                                        }

                                        const newClassGroups = field.state.value

                                        const nextClassGroups = produce(
                                          newClassGroups,
                                          (draft) => {
                                            if (!draft[educationTrack]) {
                                              draft[educationTrack] = []
                                            }
                                            draft[educationTrack].push(
                                              createNanoId<ClassGroup['id']>()
                                            )
                                          }
                                        )

                                        field.setValue(nextClassGroups)
                                      }}
                                    >
                                      <PiPlus />
                                    </IconButton>
                                  </div>

                                  <ul className="ml-4 space-y-1">
                                    {Object.values(
                                      field.state.value[educationTrack] || {}
                                    ).map((classGroupId, index) => {
                                      const classGroupDisplayName =
                                        createClassGroupDisplayName({
                                          gradeLevel:
                                            settings.minGradeLevel ||
                                            (0 as GradeLevel),
                                          index,
                                        })

                                      return (
                                        <li
                                          key={classGroupId}
                                          className="flex items-center justify-between gap-2"
                                        >
                                          {classGroupDisplayName}

                                          <IconButton
                                            label={'entfernen'}
                                            size="sm"
                                            onClick={() => {
                                              const newClassGroups =
                                                field.state.value

                                              const nextClassGroups = produce(
                                                newClassGroups,
                                                (draft) => {
                                                  draft[educationTrack] = draft[
                                                    educationTrack
                                                  ].filter(
                                                    (id) => id !== classGroupId
                                                  )
                                                }
                                              )

                                              field.setValue(nextClassGroups)
                                            }}
                                          >
                                            <PiX />
                                          </IconButton>
                                        </li>
                                      )
                                    })}
                                  </ul>
                                </li>
                              )
                            })}
                          </ul>
                        )
                      }}
                    </form.AppField>
                  </Section.Body>
                </Section.Root>

                <Section.Root>
                  <Section.Header title="Schüler" />

                  <p className="px-4 text-gray-500">
                    Wähle die zukünftige Klasse der Schüler aus, die nicht
                    versetzt wurden.
                  </p>

                  <Section.Body>
                    <table className="w-full space-y-4">
                      <thead>
                        <tr className="text-left text-sm text-gray-500">
                          <th className="pb-4">Schüler</th>
                          <th className="pb-4">Neue Klasse</th>
                          <th className="pb-4">Austritt</th>
                        </tr>
                      </thead>
                      <form.Field name="studentsWithChanges" mode="array">
                        {(field) => (
                          <tbody>
                            {field.state.value.map((studentValue, index) => {
                              const student = studentMap.get(
                                studentValue.studentId
                              )

                              const classGroupDisplayName = student?.classGroup
                                ? createClassGroupDisplayName(
                                    student.classGroup
                                  )
                                : ''

                              const currentGradeLevel =
                                student?.classGroup?.gradeLevel || null

                              const studentsClassGroupOptions =
                                currentGradeLevel
                                  ? classGroupOptions.filter(
                                      (g) => g.gradeLevel === currentGradeLevel
                                    )
                                  : []

                              return (
                                <tr key={studentValue.studentId} className="">
                                  <td className="w-full">
                                    <div>
                                      {student?.student.firstName}{' '}
                                      {student?.student.lastName}
                                    </div>
                                    <div className="text-gray-500">
                                      {classGroupDisplayName}
                                    </div>
                                  </td>

                                  <td className="pr-4">
                                    <form.AppField
                                      name={`studentsWithChanges[${index}].newClassGroupId`}
                                    >
                                      {(subField) => (
                                        <SelectInput
                                          className="w-40"
                                          placeholder="Klasse wählen"
                                          options={studentsClassGroupOptions}
                                          value={subField.state.value || ''}
                                          onChange={([nextValue]) => {
                                            subField.setValue(
                                              (nextValue as ClassGroup['id']) ||
                                                null
                                            )

                                            if (nextValue) {
                                              form.setFieldValue(
                                                `studentsWithChanges[${index}].isLeaving`,
                                                false
                                              )
                                            }
                                          }}
                                        />
                                      )}
                                    </form.AppField>
                                  </td>
                                  <td>
                                    <div className="flex items-center justify-center">
                                      <form.AppField
                                        name={`studentsWithChanges[${index}].isLeaving`}
                                      >
                                        {(subField) => (
                                          <Switch
                                            value={subField.state.value}
                                            onChange={(nextValue) => {
                                              subField.setValue(nextValue)

                                              if (nextValue) {
                                                form.setFieldValue(
                                                  `studentsWithChanges[${index}].newClassGroupId`,
                                                  null
                                                )
                                              }
                                            }}
                                          />
                                        )}
                                      </form.AppField>
                                    </div>
                                  </td>
                                </tr>
                              )
                            })}
                          </tbody>
                        )}
                      </form.Field>
                    </table>
                  </Section.Body>
                </Section.Root>
              </Render>
            </Panel.Content>
          </Panel.Root>

          <Panel.Footer className="flex justify-end gap-2 border-t border-gray-200 p-4">
            <Button
              variant="primary"
              onClick={async () => {
                await form.handleSubmit()
              }}
              disabled={nextSchoolYearCheck.existing || form.state.isSubmitting}
            >
              Neues Schuljahr anlegen
            </Button>
          </Panel.Footer>
        </Dialog.Content>
      </Dialog.Overlay>
    </Dialog.Root>
  )
}
