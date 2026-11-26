import {
  shortenHumanFirstName,
  shortenHumanLastName,
} from '@repo/api/library/services/document/human-name-helper.js'
import { FormWrapper } from '@repo/ui/components/form-wrapper.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { tw } from '@repo/ui/lib/tw.js'
import { Link } from '@tanstack/react-router'
import {
  createStudentSemesterTransaction,
  studentSemesterCollection,
} from '@/api/db/student-semester.js'
import { useIsAdmin } from '@/api/queries.jsx'
import { Header } from '@/components/header.jsx'
import { ICONS } from '@/lib/icons.jsx'
import {
  hasReportFinalized,
  ReportLockButton,
} from './report-editor/fields/report-lock-button.jsx'
import { useDocumentPageParams, useStudents } from './report-editor/hooks.js'

export const StudentList = () => {
  const pageParams = useDocumentPageParams()
  const { data: students = [] } = useStudents({
    classGroupId: pageParams.classGroupId,
    semesterId: pageParams.semesterId,
  })

  const isAdmin = useIsAdmin()

  const lockedCount = students.filter(
    (s) =>
      hasReportFinalized(s.studentSemester.config.lockedAt) ||
      s.studentSemester.config.lockedByAdmin
  ).length

  return (
    <FormWrapper.Root className="min-w-0 flex-1 border-r border-gray-200">
      <FormWrapper.Header showBorder>
        <Header.Root>
          <Header.Row>
            <Header.Title>Schüler</Header.Title>
            <Header.Items>
              <div className="text-sm">
                <span className="text-gray-500">{lockedCount}</span>/
                {students.length}
              </div>

              <IconButton
                label="Alle öffnen"
                variant="hover"
                size="sm"
                onClick={async () => {
                  const tx = createStudentSemesterTransaction()

                  tx.mutate(() => {
                    students.forEach(({ studentSemester }) => {
                      studentSemesterCollection.update(
                        studentSemester.id,
                        (draft) => {
                          const canOpen =
                            isAdmin ||
                            (!draft.config.lockedByAdmin &&
                              !hasReportFinalized(draft.config.lockedAt))

                          if (canOpen) {
                            draft.config.lockedAt = null
                            draft.config.lockedByAdmin = false
                          }
                        }
                      )
                    })
                  })

                  await (await tx.commit()).when('settled')
                }}
              >
                <ICONS.lockOpen />
              </IconButton>
              <IconButton
                label="Alle Abschließen"
                variant="border"
                size="sm"
                onClick={async () => {
                  const nextLockedAt = new Date().toISOString()
                  const tx = createStudentSemesterTransaction()

                  tx.mutate(() => {
                    students.forEach(({ studentSemester }) => {
                      studentSemesterCollection.update(
                        studentSemester.id,
                        (draft) => {
                          if (!draft.config.lockedAt) {
                            draft.config.lockedAt = nextLockedAt
                            draft.config.lockedByAdmin = isAdmin
                          }
                        }
                      )
                    })
                  })

                  await (await tx.commit()).when('settled')
                }}
              >
                <ICONS.lockClosed />
              </IconButton>
            </Header.Items>
          </Header.Row>
        </Header.Root>
      </FormWrapper.Header>
      <FormWrapper.Content className="pb-10">
        <ul className="">
          {students.map(({ student, studentSemester }, index) => {
            const studentLastName = shortenHumanLastName(student.lastName)
            const studentFirstName = shortenHumanFirstName(student.firstName)

            return (
              <li key={student.id} className="flex items-center gap-2">
                <Link
                  to="/documents"
                  search={(prev) => ({
                    ...prev,
                    ...pageParams,
                    studentId: student.id,
                  })}
                  className={tw(
                    'flex w-full items-center justify-between gap-4 border-l-3 border-transparent p-1 pl-4 text-nowrap transition-colors',
                    pageParams.studentId === student.id
                      ? 'border-brand-500'
                      : 'hover:border-gray-200'
                  )}
                >
                  <div className="mr-2 text-gray-500">
                    {(index + 1).toString().padStart(2, '0')}.
                  </div>
                  <div className="min-w-0 flex-1 truncate">
                    <div className="text-gray-500">{studentFirstName}</div>
                    <div className="">{studentLastName}</div>
                  </div>
                  <div />
                </Link>
                <div className="pr-4">
                  <ReportLockButton studentId={student.id} />
                </div>
              </li>
            )
          })}
        </ul>
      </FormWrapper.Content>
    </FormWrapper.Root>
  )
}
