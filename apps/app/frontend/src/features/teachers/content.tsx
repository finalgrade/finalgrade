import { useLiveQuery } from '@tanstack/react-db'
import React from 'react'
import { teacherCollection } from '@/api/db/teacher.js'
import { CreateButton, ImportButton } from '@/components/buttons.jsx'
import { Header } from '@/components/header.js'
import { Page } from '@/components/page.js'
import { useImportTeacherDialog } from './import-dialog/hook.js'
import { ImportTeacherDialog } from './import-dialog/import-teachers.jsx'
import { createNewTeacher } from './sheets/edit-teacher-sheet/use-edit-teacher-sheet.js'
import { TeacherTable } from './table.js'

export const TeachersContent = () => {
  const { data: teacherIds } = useLiveQuery((q) =>
    q.from({ t: teacherCollection }).select(({ t }) => ({ id: t.id }))
  )

  return (
    <Page.Root>
      <Page.Header>
        <Header.Root>
          <Header.Row>
            <Header.Title info={`(${teacherIds.length})`}>Lehrer</Header.Title>
            <Header.Items>
              <ImportButton
                entityTypeLabel="Lehrer"
                onClick={() => {
                  useImportTeacherDialog.open()
                }}
              />
              <CreateButton
                entityTypeLabel="Lehrer"
                onClick={createNewTeacher}
              />
            </Header.Items>
          </Header.Row>
        </Header.Root>
      </Page.Header>
      <Page.Content>
        <TeacherTable />
      </Page.Content>

      <ImportTeacherDialog />
    </Page.Root>
  )
}
