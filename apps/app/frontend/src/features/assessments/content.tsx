import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import { createSchoolYearDisplayName } from '@repo/api/library/services/school-year/helper.js'
import { Empty } from '@repo/ui/components/empty.jsx'
import { IconButton } from '@repo/ui/components/icon-button.jsx'
import { Render } from '@repo/ui/components/render.jsx'
import { Tooltip } from '@repo/ui/components/tooltip.js'
import { createNanoId } from '@repo/utils'
import { useNavigate, useRouter } from '@tanstack/react-router'
import { ToggleGroup } from 'radix-ui'
import React from 'react'
import {
  PiCaretLeft,
  PiGearSix,
  PiGraduationCap,
  PiUsersThree,
} from 'react-icons/pi'
import { assessmentCollection } from '@/api/db/assessment.js'
import { useActiveSchoolYear } from '@/api/queries.jsx'
import { CreateButton } from '@/components/buttons.jsx'
import { Header } from '@/components/header.jsx'
import { Page } from '@/components/page.jsx'
import type { CourseRouteSearch } from '@/routes/_authenticated/courses/course.jsx'
import { AssessmentGradesDialog } from './assessments-grades-dialog/index.jsx'
import { EditCourseConfigSheet } from './course-config-sheet/index.jsx'
import { SemesterReportGradesDialog } from './course-table/report-grades-dialog/index.jsx'
import { CourseTable } from './course-table/root.jsx'
import { ExamDialog } from './dep_exam-dialog/index.jsx'
import { useExamDialog } from './dep_exam-dialog/use-dialog.js'
import {
  useCourseGroup,
  useCourseParams,
  useCourseSemesters,
  useCourseStudents,
  useCourseSubject,
  useGradeLevelsThatCanGetGrades,
  useShowExamDialogButton,
  useTeacherSubjectAssignments,
} from './hooks.js'

export const CourseContent = () => {
  const group = useCourseGroup()
  const { data: subject } = useCourseSubject()

  const { history } = useRouter()
  const { data: teacherSubjectAssignments } = useTeacherSubjectAssignments()
  const courseSemesters = useCourseSemesters()
  const courseStudents = useCourseStudents()
  const { isLoading: isActiveSchoolYearLoading, schoolYearId } =
    useActiveSchoolYear()

  const gradeLevelsThatCanGetGrades = useGradeLevelsThatCanGetGrades()

  const courseIsGraded = gradeLevelsThatCanGetGrades.length > 0

  const { subjectId, classGroupId, teachingGroupId, semesterId } =
    useCourseParams()

  const showExamDialogButton = useShowExamDialogButton()

  const navigate = useNavigate({
    from: '/courses/course',
  })

  const createAssessment = async () => {
    await assessmentCollection
      .insert({
        classGroupId: classGroupId || null,
        createdAt: new Date().toISOString(),
        displayName: '',
        id: createNanoId(),
        schoolYearId,
        semesterId,
        subjectId,
        teachingGroupId: teachingGroupId || null,
        type: 'default',
        updatedAt: new Date().toISOString(),
        writtenAt: null,
      })
      .when('settled')
  }

  return (
    <Page.Root scrollable>
      <Page.Header>
        <Header.Root>
          <Header.Row>
            <div className="flex items-center gap-2">
              <div>
                <IconButton
                  label="Zurück"
                  onClick={() => {
                    if (history.canGoBack()) {
                      history.back()
                      return
                    }

                    navigate({
                      to: '/courses',
                    })
                  }}
                >
                  <PiCaretLeft />
                </IconButton>
              </div>
              <div>
                <Header.Title info={group?.displayName || ''}>
                  {subject?.displayName}{' '}
                </Header.Title>
                <Header.Subline>
                  <span>
                    {createSchoolYearDisplayName(schoolYearId, courseSemesters)}
                  </span>
                  <span className="flex items-center gap-1">
                    <PiGraduationCap className="text-gray-700" />
                    {teacherSubjectAssignments
                      .map((ct) => ct.teacher?.lastName)
                      .join(' & ')}
                  </span>
                </Header.Subline>
              </div>
            </div>
            <Header.Items>
              <IconButton
                label="Schüler hinzufügen"
                onClick={() => {
                  navigate({
                    replace: true,
                    search: (prev) =>
                      ({
                        ...prev,
                        groupSheetTabId: 'student',
                      }) satisfies CourseRouteSearch,
                  })
                }}
              >
                <PiGearSix />
              </IconButton>

              {courseIsGraded && showExamDialogButton && (
                <IconButton
                  label="Abschlussnoten"
                  colorMode="gray"
                  variant="border"
                  onClick={() => {
                    useExamDialog.open({
                      classGroupId,
                      schoolYearId,
                      studentId: null,
                      subjectId,
                      teachingGroupId,
                    })
                  }}
                >
                  <PiGraduationCap />
                </IconButton>
              )}

              <ToggleGroup.Root
                type="single"
                value={semesterId}
                onValueChange={(next) => {
                  if (!next) {
                    return
                  }

                  const nextSemesterId = next as Semester['id']

                  const nextSemester = courseSemesters.find(
                    (s) => s.id === nextSemesterId
                  )

                  navigate({
                    replace: true,
                    search: (prev) =>
                      ({
                        ...prev,
                        semesterIndex: nextSemester?.index ?? 0,
                      }) satisfies CourseRouteSearch,
                  })
                }}
                className="flex h-8 items-center rounded-lg bg-gray-100 p-0.5"
              >
                {courseSemesters.map((semester) => {
                  return (
                    <Tooltip.Root key={semester.id}>
                      <ToggleGroup.Item
                        value={semester.id}
                        className="h-full cursor-pointer rounded-md bg-gray-100 px-4 text-center text-sm font-semibold text-gray-500 transition-all first:rounded-l-lg last:rounded-r-lg hover:text-gray-900 data-[state=on]:bg-white data-[state=on]:text-gray-900 data-[state=on]:shadow-xs"
                        asChild
                      >
                        <Tooltip.Trigger>{semester.index + 1}</Tooltip.Trigger>
                      </ToggleGroup.Item>
                      <Tooltip.Content>{semester.displayName}</Tooltip.Content>
                    </Tooltip.Root>
                  )
                })}
              </ToggleGroup.Root>

              <Render if={courseIsGraded}>
                <CreateButton
                  entityTypeLabel="Leistungsnachweis"
                  onClick={() => {
                    createAssessment()
                  }}
                />
              </Render>
            </Header.Items>
          </Header.Row>
        </Header.Root>
      </Page.Header>
      <Page.Content>
        <Render if={!courseIsGraded}>
          <Empty.Root className="">
            <Empty.Header>
              <Empty.Icon>
                <PiGraduationCap />
              </Empty.Icon>
              <Empty.Title>Keine Noten möglich</Empty.Title>
              <Empty.Description>
                Dieser Kurs wird nicht benotet
              </Empty.Description>
            </Empty.Header>
          </Empty.Root>
        </Render>

        <Render if={courseIsGraded && courseStudents.length === 0}>
          <Empty.Root className="">
            <Empty.Header>
              <Empty.Icon>
                <PiUsersThree />
              </Empty.Icon>
              <Empty.Title>Keine Schüler</Empty.Title>
              <Empty.Description>
                In diesem Kurs sind keine Schüler eingetragen
              </Empty.Description>
            </Empty.Header>
          </Empty.Root>
        </Render>

        <Render
          if={
            courseIsGraded &&
            courseStudents.length > 0 &&
            !isActiveSchoolYearLoading
          }
        >
          <CourseTable />
        </Render>
        <EditCourseConfigSheet />
        <AssessmentGradesDialog />
        <SemesterReportGradesDialog />
        <ExamDialog />
      </Page.Content>
    </Page.Root>
  )
}
