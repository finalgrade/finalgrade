import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import { shortenHumanFirstName } from '@repo/api/library/services/document/human-name-helper.js'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { Render } from '@repo/ui/components/render.jsx'
import { and, eq, useLiveQuery } from '@tanstack/react-db'
import { useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo } from 'react'
import {
  PiCardsThree,
  PiCaretRightBold,
  PiGear,
  PiLayout,
} from 'react-icons/pi'
import { fontCollection } from '@/api/db/font.js'
import { studentCollection } from '@/api/db/student.js'
import { templateCollection } from '@/api/db/template.js'
import { usePermissions } from '@/api/permissions.js'
import {
  useActiveSchoolYear,
  useClassGroupIdsOfSessionTeacher,
  useClassGroups,
  useSemester,
} from '@/api/queries.js'
import { useClassGroupHighestEducationTrack } from '@/api/use-education-track.js'
import { Header } from '@/components/header.js'
import { Page } from '@/components/page.js'
import type { DocumentRouteSearch } from '@/routes/_authenticated/documents.jsx'
import { getSemesterDisplayName } from './helper.js'
import { BatchDialog } from './report-editor/batch-dialog/index.jsx'
import { ValidationHints } from './report-editor/hints/index.jsx'
import { useDocumentPageParams, useStudents } from './report-editor/hooks.js'
import { ReportEditor } from './report-editor/index.js'
import { NavSelect } from './report-editor/nav-select.jsx'
import { PrintButton } from './report-editor/print/button.jsx'
import { PrintDialog } from './report-editor/print/dialog.jsx'

export const DocumentsPageContent = () => {
  const navigate = useNavigate({
    from: '/documents',
  })

  const { classGroupId, semesterId, templateName, studentId, isUiCollapsed } =
    useDocumentPageParams()

  const permissions = usePermissions()

  const activeSchoolYear = useActiveSchoolYear()

  const { data: students = [] } = useStudents({
    classGroupId,
    semesterId,
  })

  const { data: classGroups = [] } = useClassGroups()

  const classGroup = useMemo(() => {
    if (!classGroupId) {
      return undefined
    }

    return classGroups.find((cg) => cg.id === classGroupId)
  }, [classGroupId, classGroups])

  const classGroupIdsOfSessionTeacher = useClassGroupIdsOfSessionTeacher()

  const { data: semester } = useSemester(semesterId)

  const { data: student } = useLiveQuery({
    query: (q) => {
      if (!studentId) {
        return null
      }

      return q
        .from({ s: studentCollection })
        .where(({ s }) => eq(s.id, studentId))
        .findOne()
        .select(({ s }) => ({
          birthDate: s.birthDate,
          firstName: s.firstName,
          lastName: s.lastName,
        }))
    },
  })

  const { data: templates = [] } = useLiveQuery({
    query: (q) =>
      q
        .from({ t: templateCollection })
        .where(({ t }) =>
          and(
            eq(t.schoolYearId, activeSchoolYear.schoolYearId),
            eq(t.semesterId, semesterId),
            eq(t.isVisible, true)
          )
        )
        .orderBy(({ t }) => t.displayName, 'asc'),
  })

  const { data: template } = useLiveQuery({
    query: (q) =>
      q
        .from({ t: templateCollection })
        .where(({ t }) =>
          and(
            eq(t.name, templateName),
            eq(t.schoolYearId, activeSchoolYear.schoolYearId)
          )
        )
        .findOne(),
  })

  // preload fonts
  useLiveQuery((q) => q.from({ t: fontCollection }))

  // Apply defaults when search params are empty and data is available
  useEffect(() => {
    const updates: Partial<DocumentRouteSearch> = {}

    if (classGroupId && classGroupIdsOfSessionTeacher.length > 0) {
      updates.classGroupId = classGroupIdsOfSessionTeacher.includes(
        classGroupId
      )
        ? classGroupId
        : classGroupIdsOfSessionTeacher[0]
    } else if (!classGroupId && classGroups.length > 0) {
      updates.classGroupId =
        classGroupIdsOfSessionTeacher[0] || classGroups[0].id
    }

    if (!studentId && students.length > 0) {
      updates.studentId = students[0].student.id
    }

    if (!semesterId && activeSchoolYear.semesterId) {
      updates.semesterId = activeSchoolYear.semesterId
    }

    if (!templateName && templates.length > 0) {
      updates.templateName = templates[0].name
    }

    if (Object.keys(updates).length > 0) {
      navigate({
        replace: true,
        search: (prev) => ({ ...prev, ...updates }),
      })
    }
  }, [
    students,
    classGroups,
    classGroup,
    templates,
    studentId,
    semesterId,
    templateName,
    classGroupId,
    activeSchoolYear,
    navigate,
    classGroupIdsOfSessionTeacher,
  ])

  const classGroupHighestEducationTrack = useClassGroupHighestEducationTrack()

  const educationTrack = useMemo(() => {
    if (!classGroup) {
      return 'GYMNASIAL'
    }

    return classGroupHighestEducationTrack.get(classGroup.id) || 'GYMNASIAL'
  }, [classGroup, classGroupHighestEducationTrack])

  const classGroupDisplayName =
    classGroup &&
    createClassGroupDisplayName({
      gradeLevel: classGroup.gradeLevel,
      index: classGroup.index,
    })

  return (
    <Page.Root>
      <Page.Header showBorder>
        <Header.Root>
          <Header.Row>
            <Header.Items>
              <div>
                <Header.Title>
                  {student
                    ? `${shortenHumanFirstName(student?.firstName) || ''} ${student?.lastName}`
                    : ''}
                  <span className="ml-4">
                    <ValidationHints />
                  </span>
                </Header.Title>
                <Breadcrumbs.Root
                  className="text-gray-500"
                  icon={<PiCaretRightBold />}
                >
                  {/* <Breadcrumbs.Item>
                    <Breadcrumbs.ItemText>Dokumente</Breadcrumbs.ItemText>
                  </Breadcrumbs.Item>
                  <Breadcrumbs.Icon /> */}
                  <Breadcrumbs.Item>
                    <NavSelect.Root
                      onChange={(nextTemplateName) => {
                        navigate({
                          replace: true,
                          search: (prev) => ({
                            ...prev,
                            templateName: nextTemplateName as Template['name'],
                          }),
                        })
                      }}
                      value={templateName}
                    >
                      <NavSelect.Trigger asChild>
                        <Breadcrumbs.ItemButton>
                          {template?.displayName}
                        </Breadcrumbs.ItemButton>
                      </NavSelect.Trigger>
                      <NavSelect.Content>
                        <div className="flex items-center justify-between gap-2 p-2">
                          <h3 className="font-semibold text-gray-600">
                            Templates
                          </h3>
                          <Render
                            if={permissions.canCallService(
                              'templateService',
                              'list'
                            )}
                          >
                            <IconButton
                              label="Templates verwalten"
                              onClick={() => {
                                navigate({
                                  replace: true,
                                  search: (prev) =>
                                    ({
                                      ...prev,
                                      isUiCollapsed: false,
                                      mode:
                                        prev.mode === 'template'
                                          ? 'document'
                                          : 'template',
                                    }) satisfies DocumentRouteSearch,
                                })
                              }}
                            >
                              <PiGear />
                            </IconButton>
                          </Render>
                        </div>
                        {templates.map((t) => {
                          return (
                            <NavSelect.Item key={t.id} value={t.name}>
                              {t.displayName}
                            </NavSelect.Item>
                          )
                        })}
                      </NavSelect.Content>
                    </NavSelect.Root>
                  </Breadcrumbs.Item>
                  <Breadcrumbs.Icon />
                  <Breadcrumbs.Item>
                    <NavSelect.Root
                      onChange={(nextClassGroupId) => {
                        navigate({
                          search: (prev) => ({
                            ...prev,
                            classGroupId: nextClassGroupId as ClassGroup['id'],
                            studentId: '' as Student['id'], // Reset student selection when class group changes
                          }),
                        })
                      }}
                      value={classGroupId || ''}
                    >
                      <NavSelect.Trigger asChild>
                        <Breadcrumbs.ItemButton>
                          {classGroupDisplayName}
                        </Breadcrumbs.ItemButton>
                      </NavSelect.Trigger>
                      <NavSelect.Content>
                        {classGroups.map((cg) => (
                          <NavSelect.Item key={cg.id} value={cg.id}>
                            {createClassGroupDisplayName({
                              gradeLevel: cg.gradeLevel,
                              index: cg.index,
                            })}
                          </NavSelect.Item>
                        ))}
                      </NavSelect.Content>
                    </NavSelect.Root>
                  </Breadcrumbs.Item>
                  <Breadcrumbs.Icon />
                  <Breadcrumbs.Item>
                    <NavSelect.Root
                      value={semesterId}
                      onChange={(nextSemesterId) => {
                        navigate({
                          search: (prev) => ({
                            ...prev,
                            semesterId: nextSemesterId as Semester['id'],
                          }),
                        })
                      }}
                    >
                      <NavSelect.Trigger asChild>
                        <Breadcrumbs.ItemButton>
                          {getSemesterDisplayName({
                            educationTrack,
                            gradeLevel:
                              classGroup?.gradeLevel ?? (0 as GradeLevel),
                            semester,
                          })}
                        </Breadcrumbs.ItemButton>
                      </NavSelect.Trigger>
                      <NavSelect.Content>
                        {activeSchoolYear.semesters.map((sem) => (
                          <NavSelect.Item key={sem.id} value={sem.id}>
                            {getSemesterDisplayName({
                              educationTrack,
                              gradeLevel:
                                classGroup?.gradeLevel ?? (0 as GradeLevel),
                              semester: sem,
                            }) || 'unbekanntes Semester'}
                          </NavSelect.Item>
                        ))}
                      </NavSelect.Content>
                    </NavSelect.Root>
                  </Breadcrumbs.Item>
                </Breadcrumbs.Root>
              </div>
            </Header.Items>
            <Header.Items>
              <IconButton
                label="Minimize UI"
                onClick={() => {
                  navigate({
                    replace: true,
                    search: (prev) => ({
                      ...prev,
                      isUiCollapsed: !isUiCollapsed,
                    }),
                  })
                }}
              >
                <PiLayout />
              </IconButton>

              <IconButton
                label="Stapelverarbeitung öffnen"
                onClick={() => {
                  navigate({
                    replace: true,
                    search: (prev) => ({ ...prev, batchDialogIsOpen: true }),
                  })
                }}
              >
                <PiCardsThree />
              </IconButton>

              <PrintButton />
            </Header.Items>
          </Header.Row>
        </Header.Root>
      </Page.Header>

      <Page.Content className="flex flex-1 flex-col p-0">
        <ReportEditor />
      </Page.Content>

      <BatchDialog />
      <PrintDialog />
    </Page.Root>
  )
}
