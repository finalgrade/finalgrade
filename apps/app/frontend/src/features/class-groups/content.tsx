import React from 'react'
import { useActiveSchoolYear, useClassGroups } from '@/api/queries.jsx'
import { CreateButton, ImportButton } from '@/components/buttons.jsx'
import { Header } from '@/components/header.js'
import { Page } from '@/components/page.js'
import { useImportClassGroupDialog } from './import-dialog/hook.js'
import { ImportClassGroupDialog } from './import-dialog/import-class-groups.jsx'
import { createNewClassGroup } from './sheets/edit-classgroup-sheet/use-edit-classgroup-sheet.js'
import { GroupTable } from './table.js'

export const ClassGroupsContent = () => {
  const activeSchoolYear = useActiveSchoolYear()
  const { data: groupsList = [] } = useClassGroups(
    activeSchoolYear.schoolYearId
  )

  return (
    <Page.Root>
      <Page.Header>
        <Header.Root>
          <Header.Row>
            <Header.Title info={`(${groupsList.length})`}>Klassen</Header.Title>
            <Header.Items>
              <ImportButton
                entityTypeLabel="Klassen"
                onClick={() => {
                  useImportClassGroupDialog.open()
                }}
              />
              <CreateButton
                entityTypeLabel="Klassen"
                onClick={createNewClassGroup}
              />
            </Header.Items>
          </Header.Row>
        </Header.Root>
      </Page.Header>

      <Page.Content>
        <GroupTable />
      </Page.Content>

      <ImportClassGroupDialog />
    </Page.Root>
  )
}
