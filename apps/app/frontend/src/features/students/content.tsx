import { useLiveQuery } from '@tanstack/react-db'
import React from 'react'
import { studentCollection } from '@/api/db/student.js'
import { CreateButton, ImportButton } from '@/components/buttons.jsx'
import { Header } from '@/components/header.js'
import { Page } from '@/components/page.js'
import { useImportStudentDialog } from './import-dialog/hook.js'
import { ImportStudentDialog } from './import-dialog/import-course-student.jsx'
import { createNewStudent } from './sheets/edit-student-sheet/use-edit-student-sheet.js'
import { StudentTable } from './table.js'

export const StudentsContent = () => {
  const { data: studentsList = [] } = useLiveQuery({ query: (q) => q.from({ student: studentCollection }) })

  return (
    <Page.Root>
      <Page.Header>
        <Header.Root>
          <Header.Row>
            <Header.Title info={`(${studentsList.length})`}>
              Schüler
            </Header.Title>
            <Header.Items>
              <ImportButton
                entityTypeLabel="Schüler"
                onClick={() => {
                  useImportStudentDialog.open()
                }}
              />
              <CreateButton
                entityTypeLabel="Schüler"
                onClick={createNewStudent}
              />
            </Header.Items>
          </Header.Row>
        </Header.Root>
      </Page.Header>

      <Page.Content>
        <StudentTable />
      </Page.Content>

      <ImportStudentDialog />
    </Page.Root>
  )
}
