import { useLiveQuery } from '@tanstack/react-db'
import React from 'react'
import { userCollection } from '@/api/db/user.js'
import { CreateButton } from '@/components/buttons.jsx'
import { Header } from '@/components/header.js'
import { Page } from '@/components/page.js'
import { createNewUser } from './sheets/edit-user-sheet/use-edit-user-sheet.js'
import { UserTable } from './table.js'

export const UsersContent = () => {
  const { data: userIds } = useLiveQuery((q) =>
    q.from({ u: userCollection }).select(({ u }) => ({ id: u.id }))
  )

  return (
    <Page.Root>
      <Page.Header>
        <Header.Root>
          <Header.Row>
            <Header.Title info={`(${userIds.length})`}>Benutzer</Header.Title>
            <Header.Items>
              <CreateButton
                entityTypeLabel="Benutzer"
                onClick={() => createNewUser()}
              />
            </Header.Items>
          </Header.Row>
        </Header.Root>
      </Page.Header>
      <Page.Content>
        <UserTable />
      </Page.Content>
    </Page.Root>
  )
}
