import type { DocumentText } from '@repo/api/library/entites/text-template/document-text.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { Render } from '@repo/ui/components/render.jsx'
import { SearchEmpty } from '@repo/ui/components/search-empty.jsx'
import { Section } from '@repo/ui/components/section.js'
import { useMatchSorter } from '@repo/ui/hooks/use-match-sorter.jsx'
import { createNanoId } from '@repo/utils'
import { useLiveQuery } from '@tanstack/react-db'
import { useState } from 'react'
import { PiPlus } from 'react-icons/pi'
import { textTemplateCollection } from '@/api/db/text-template.js'
import { SearchInput } from '@/components/search-input.js'
import { LinkList, Page } from '../components/page-components.js'
import { useSettingsHashRouter } from '../hash-router.js'

export const TextTemplateIndexPage = () => {
  const navigateTo = useSettingsHashRouter((s) => s.navigateTo)
  const [searchTerm, setSearchTerm] = useState('')

  const { data: textTemplates = [] } = useLiveQuery((q) =>
    q
      .from({ c: textTemplateCollection })
      .orderBy(({ c }) => c.displayName, 'asc')
  )

  const filteredItems = useMatchSorter({
    items: textTemplates,
    keys: ['displayName'],
    searchTerm,
  })

  const handleCreateTextTemplate = async () => {
    const id = createNanoId()

    const tx = textTemplateCollection.insert({
      delimiter: ' ',
      description: '',
      displayName: 'Neue Vorlage',
      gradeLevels: [],
      id,
      multiSelect: false,
      type: 'student',
      variants: [
        {
          content: '' as DocumentText,
          displayName: 'Variante 1',
          id: createNanoId(),
        },
      ],
    })

    navigateTo({ detail: id, page: 'text-templates' })
  }

  return (
    <Page.Root>
      <Page.Header
        title="Kommentar-Vorlagen"
        description="Verwalte hier die Kommentar-Vorlagen für die Dokument-Generierung"
      >
        <SearchInput onChange={setSearchTerm} />
        <IconButton
          label="Vorlage erstellen"
          onClick={handleCreateTextTemplate}
        >
          <PiPlus />
        </IconButton>
      </Page.Header>
      <Page.Content>
        <Section.Root>
          <Section.Body>
            <Render if={filteredItems.length === 0}>
              <SearchEmpty />
            </Render>

            <Render if={filteredItems.length > 0}>
              <LinkList.Root>
                {filteredItems.map((textTemplate) => (
                  <LinkList.Link
                    key={textTemplate.id}
                    onClick={() => {
                      navigateTo({
                        detail: textTemplate.id,
                        page: 'text-templates',
                      })
                    }}
                  >
                    <LinkList.Title>{textTemplate.displayName}</LinkList.Title>
                    <LinkList.Info />
                  </LinkList.Link>
                ))}
              </LinkList.Root>
            </Render>
          </Section.Body>
        </Section.Root>
      </Page.Content>
    </Page.Root>
  )
}
