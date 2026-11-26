import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import { Empty } from '@repo/ui/components/empty.js'
import { Link } from '@tanstack/react-router'
import { matchSorter } from 'match-sorter'
import { Suspense, useMemo, useState } from 'react'
import { PiGraduationCap } from 'react-icons/pi'
import { useActiveSchoolYear } from '@/api/queries.js'
import { Header } from '@/components/header.js'
import { Page } from '@/components/page.js'
import { SearchInput } from '@/components/search-input.js'
import { type CourseListItem, useCourseList } from '../course/hook.js'

const DashboardCourseList = ({ searchTerm }: { searchTerm: string }) => {
  const activeSchoolYear = useActiveSchoolYear()
  const courses = useCourseList(activeSchoolYear.schoolYearId, 'MY_COURSES')

  const filteredCourses = matchSorter(courses, searchTerm, {
    keys: ['displayName'],
    threshold: matchSorter.rankings.MATCHES,
  })

  const subjectGroups = useMemo(() => {
    const groups = new Map<
      Subject['id'],
      {
        subject: CourseListItem['subject']
        coursesOfSubject: CourseListItem[]
      }
    >()

    filteredCourses.forEach((course) => {
      const subject = course.subject
      groups
        .getOrInsert(subject.id, {
          coursesOfSubject: [],
          subject,
        })
        .coursesOfSubject.push(course)
    })

    return Array.from(groups.values())
  }, [filteredCourses])

  if (courses.length === 0) {
    return (
      <Empty.Root>
        <Empty.Header>
          <Empty.Icon>
            <PiGraduationCap />
          </Empty.Icon>
          <Empty.Title>Keine Kurse gefunden</Empty.Title>
          <Empty.Description>
            Es wurden keine Kurse für das aktuelle Schuljahr gefunden.
          </Empty.Description>
        </Empty.Header>
      </Empty.Root>
    )
  }

  return (
    <ul className="space-y-8 pb-20">
      {subjectGroups.map(({ subject, coursesOfSubject }) => {
        return (
          <li key={subject.id} className="space-y-4">
            <h2 className="text-sm font-semibold tracking-wide text-gray-500 uppercase">
              {subject.displayName}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {coursesOfSubject.map((course) => (
                <li key={course.id} className="">
                  <Link
                    className="block rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-100"
                    to="/courses/course"
                    search={{
                      classGroupId:
                        course.classGroup?.id || ('' as ClassGroup['id']),
                      semesterIndex: undefined,
                      subjectId: course.subject.id,
                      teachingGroupId:
                        course.teachingGroup?.id || ('' as TeachingGroup['id']),
                    }}
                  >
                    {course.displayName}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        )
      })}
    </ul>
  )
}

export const DashboardContent = () => {
  const [searchTerm, setSearchTerm] = useState('')

  return (
    <Page.Root scrollable>
      <Page.Header>
        <Header.Root>
          <Header.Row>
            <Header.Title>Kurse</Header.Title>
            <Header.Items>
              <SearchInput
                placeholder="Suche Kurs"
                onChange={(val) => setSearchTerm(val)}
              />
            </Header.Items>
          </Header.Row>
        </Header.Root>
      </Page.Header>

      <Page.Content>
        <Suspense
          fallback={
            <div className="text-center text-gray-500">Lade Kurse...</div>
          }
        >
          <DashboardCourseList searchTerm={searchTerm} />
        </Suspense>
      </Page.Content>
    </Page.Root>
  )
}
