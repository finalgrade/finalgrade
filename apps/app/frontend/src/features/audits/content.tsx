import React from 'react'
import { Header } from '@/components/header.js'
import { Page } from '@/components/page.js'
import { AuditTable } from './table.js'

export const AuditContent = () => {
  return (
    <Page.Root scrollable>
      <Page.Header>
        <Header.Root>
          <Header.Row>
            <Header.Title>Audit</Header.Title>
          </Header.Row>
        </Header.Root>
      </Page.Header>
      <Page.Content>
        <AuditTable />
      </Page.Content>
    </Page.Root>
  )
}
