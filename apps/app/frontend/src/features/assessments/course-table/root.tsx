import type { AssessmentOutput } from '@repo/api/library/services/assessment/dto/output.js'
import type { GradeOutput } from '@repo/api/library/services/grade/dto/output.js'
import { ScrollArea } from '@repo/ui/components/scroll-area.jsx'
import { useMemo, useRef } from 'react'
import { Focus } from '@/components/focus/index.jsx'
import { calculateAverage } from '../helper.js'
import {
  useAssessmentsForStudents,
  useCalculationConfigByGradeLevelAndEducationTrack,
  useCourseParams,
  useCourseSemesters,
  useCourseStudents,
  useGradesOfAssessments,
} from '../hooks.js'
import { CourseTableCenter, CourseTableCenterHeader } from './center.jsx'
import { useCourseTableAverages } from './course-table-averages/use-course-table-averages.js'
import {
  CourseTableLeftAside,
  CourseTableLeftAsideHeader,
} from './left-aside.jsx'
import {
  CourseTableRightAside,
  CourseTableRightAsideHeader,
} from './right-aside.jsx'
import { LEFT_SECTION_WIDTH_PX, RIGHT_SECTION_WIDTH_PX } from './table/const.js'
import { useScrollSync } from './table/scroll-hook.js'

export const CourseTable = () => {
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  useScrollSync(scrollerRef)

  const { semesterId } = useCourseParams()
  const students = useCourseStudents()
  const assessments = useAssessmentsForStudents(students)
  const calculationConfigs = useCalculationConfigByGradeLevelAndEducationTrack()
  const semesters = useCourseSemesters()

  const assessmentIds = useMemo(
    () => assessments.map((assessment) => assessment.id).sort(),
    [assessments]
  )

  const { data: grades = [] } = useGradesOfAssessments(assessmentIds)

  const gradesById = useMemo(
    () => new Map(grades.map((grade) => [grade.id, grade] as const)),
    [grades]
  )

  const averagesByAssessment = useMemo(() => {
    const values = new Map<AssessmentOutput['id'], GradeOutput['value'][]>()

    grades.forEach((grade) => {
      values.getOrInsert(grade.assessmentId, []).push(grade.value)
    })

    return new Map(
      Array.from(values, ([id, assessmentGrades]) => [
        id,
        calculateAverage(assessmentGrades)?.asString ?? null,
      ])
    )
  }, [grades])

  const averagesByStudent = useCourseTableAverages({
    assessments,
    calculationConfigs,
    grades,
    semesterId,
    semesters,
    students,
  })

  return (
    <Focus.Root groupId="course-table">
      <div className="mb-10 w-full">
        <header className="sticky top-20 z-10 bg-white">
          <div className="flex rounded-t-lg border border-gray-200 bg-white">
            <aside
              className=""
              data-section="left"
              style={{
                flexShrink: 0,
                width: `${LEFT_SECTION_WIDTH_PX}px`,
              }}
            >
              <CourseTableLeftAsideHeader totalStudents={students.length} />
            </aside>
            <main data-section="center" className="w-full overflow-hidden">
              <CourseTableCenterHeader
                assessments={assessments}
                calculationConfigs={calculationConfigs}
                averagesByAssessment={averagesByAssessment}
              />
            </main>
            <aside
              className=""
              data-section="right"
              style={{
                flexShrink: 0,
                width: `${RIGHT_SECTION_WIDTH_PX}px`,
              }}
            >
              <CourseTableRightAsideHeader />
            </aside>
          </div>
        </header>
        <main className="flex rounded-b-lg border-x border-b border-gray-200">
          <aside
            className="bg-white"
            style={{
              flexShrink: 0,
              width: `${LEFT_SECTION_WIDTH_PX}px`,
            }}
          >
            <CourseTableLeftAside students={students} />
          </aside>
          <div className="w-full overflow-hidden">
            <ScrollArea.Root>
              <ScrollArea.Viewport ref={scrollerRef}>
                <CourseTableCenter
                  students={students}
                  assessments={assessments}
                  gradesById={gradesById}
                  calculationConfigs={calculationConfigs}
                />
              </ScrollArea.Viewport>
            </ScrollArea.Root>
          </div>
          <aside
            className="bg-white"
            style={{
              flexShrink: 0,
              width: `${RIGHT_SECTION_WIDTH_PX}px`,
            }}
          >
            <CourseTableRightAside
              students={students}
              averagesByStudent={averagesByStudent}
              calculationConfigs={calculationConfigs}
            />
          </aside>
        </main>
      </div>
    </Focus.Root>
  )
}
