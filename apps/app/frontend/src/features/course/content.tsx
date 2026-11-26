import { Button } from '@repo/ui/components/button.js'
import { useNavigate } from '@tanstack/react-router'
import React, { Suspense } from 'react'
import { ImportButton } from '@/components/buttons.jsx'
import { Header } from '@/components/header.js'
import { Page } from '@/components/page.js'
import { CourseConfigDialog } from './course-config-dialog/index.jsx'
import { EditTeachingGroupDialog } from './edit-teaching-group-dialog/index.jsx'
import { ImportTeacherSubjectAssignmentDialog } from './import-course-teachers-dialog/index.jsx'
import { useImportTeacherSubjectAssignmentDialog } from './import-course-teachers-dialog/use-import-course-teachers-dialog.js'
import { CourseTable } from './table.js'

export const CourseListContent = () => {
  const navigate = useNavigate({
    from: '/courses/',
  })

  return (
    <Page.Root>
      <Page.Header>
        <Header.Root>
          <Header.Row>
            <Header.Title>Kurse</Header.Title>
            <Header.Items>
              <ImportButton
                entityTypeLabel="Kurs"
                onClick={() => {
                  useImportTeacherSubjectAssignmentDialog.open()
                }}
              />
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  navigate({
                    replace: true,
                    search: (prev) => ({
                      courseDetailIsOpen: !prev.courseDetailIsOpen,
                    }),
                    to: '/courses',
                  })
                }}
              >
                Kurseinstellungen
              </Button>
            </Header.Items>
          </Header.Row>
        </Header.Root>
      </Page.Header>

      <Page.Content>
        <Suspense>
          <CourseTable />
        </Suspense>
      </Page.Content>

      <CourseConfigDialog />
      <EditTeachingGroupDialog />
      <ImportTeacherSubjectAssignmentDialog />
    </Page.Root>
  )
}
