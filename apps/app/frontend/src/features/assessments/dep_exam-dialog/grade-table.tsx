import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import { Badge } from '@repo/ui/components/badge.js'
import { Focus } from '@/components/focus/index.jsx'
import { withFieldGroup } from '@/components/forms/form.jsx'
import { Cell, Row } from '../course-table/table/base.jsx'
import { useCourseStudents } from '../hooks.js'
import { StudentAverage } from '../student-average.jsx'
import { type ExamWithSubjects, examFormOpts } from './form.js'
import { ExamGradeSelector } from './grade-selector.jsx'

export const ExamGradeTable = withFieldGroup({
  defaultValues: examFormOpts.defaultValues,
  props: {} as {
    lastSemesterId: Semester['id']
    subjectId: Subject['id']
    exams: ExamWithSubjects[]
  },
  render: ({ group, lastSemesterId, subjectId, exams }) => {
    const courseStudents = useCourseStudents()

    return (
      <div className="space-y-4 px-4">
        <div className="flex gap-6">
          <div className="min-w-60 shrink-0 border-r border-gray-300 pr-4">
            <ul>
              {courseStudents.map((student, index) => (
                <Row key={student.id} asChild>
                  <li>
                    <Cell className="w-full">
                      <div className="flex items-center justify-between gap-4">
                        <div className="text-gray-600">{index + 1}</div>
                        <div className="w-full">
                          <div className="truncate text-nowrap text-gray-500">
                            {student.firstName}
                          </div>
                          <span className="truncate font-semibold text-nowrap">
                            {student.lastName}{' '}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge>{student.classGroup.displayName}</Badge>

                          <group.Subscribe
                            selector={(s) =>
                              s.values.grades.find(
                                (g) => g.studentId === student.id
                              )
                            }
                          >
                            {(grade) => {
                              return (
                                <StudentAverage
                                  studentId={student.id}
                                  semesterId={lastSemesterId}
                                />
                              )
                            }}
                          </group.Subscribe>
                        </div>
                      </div>
                    </Cell>
                  </li>
                </Row>
              ))}
            </ul>
          </div>
          <div className="w-full">
            <Focus.Root groupId="student-grade-selector">
              <ul>
                {courseStudents.map((student, index) => (
                  <Row key={student.id} asChild>
                    <li>
                      <ExamGradeSelector
                        studentId={student.id}
                        studentIndex={index}
                        gradeLevel={student.classGroup.gradeLevel}
                        educationTrack={student.educationTrack}
                        subjectId={subjectId}
                        exams={exams}
                        form={group}
                        fields={{ grades: 'grades' }}
                      />
                    </li>
                  </Row>
                ))}
              </ul>
            </Focus.Root>
          </div>
        </div>
      </div>
    )
  },
})
