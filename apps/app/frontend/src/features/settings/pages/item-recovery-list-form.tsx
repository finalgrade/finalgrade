import type { ListRecoveryItemsOutput } from '@repo/api/library/services/item-recovery/dto/output.js'
import { Badge } from '@repo/ui/components/badge.jsx'
import { Render } from '@repo/ui/components/render.jsx'
import { SearchEmpty } from '@repo/ui/components/search-empty.jsx'
import { Section } from '@repo/ui/components/section.js'
import { useMatchSorter } from '@repo/ui/hooks/use-match-sorter.jsx'
import { useMemo, useState } from 'react'
import { useActiveSchoolYear, useItemRecoveryList } from '@/api/queries.jsx'
import { SearchInput } from '@/components/search-input.js'
import { LinkList, Page } from '../components/page-components.js'
import { useSettingsHashRouter } from '../hash-router.js'

export const ITEM_RECOVERY_DISPLAY_NAMES = {
  calculationSettings: 'Berechnungseinstellungen',
  classGroups: 'Klassen',
  curriculumItems: 'Lehrplan-Elemente',
  semesters: 'Semester',
  students: 'Schüler',
  teachers: 'Lehrkräfte',
  users: 'Benutzer',
} satisfies Record<keyof ListRecoveryItemsOutput, string>

export const ItemRecoveryIndexPage = () => {
  const navigateTo = useSettingsHashRouter((s) => s.navigateTo)
  const [searchTerm, setSearchTerm] = useState('')

  const activeSchoolYearId = useActiveSchoolYear()

  const { data: itemRecovery } = useItemRecoveryList(
    activeSchoolYearId.schoolYearId
  )

  const items = useMemo(() => {
    if (!itemRecovery) {
      return []
    }

    return Object.entries(itemRecovery)
      .map(([key, entries]) => {
        const displayName = ITEM_RECOVERY_DISPLAY_NAMES[key]

        return {
          displayName,
          entries,
          id: key,
        }
      })
      .sort((a, b) => a.displayName.localeCompare(b.displayName))
  }, [itemRecovery])

  const filteredItems = useMatchSorter({
    items,
    keys: ['displayName'],
    searchTerm,
  })

  return (
    <Page.Root>
      <Page.Header
        title="Kommentar-Vorlagen"
        description="Verwalte hier die Kommentar-Vorlagen für die Dokument-Generierung"
      >
        <SearchInput onChange={setSearchTerm} />
      </Page.Header>
      <Page.Content>
        <Section.Root>
          <Section.Body>
            <Render if={filteredItems.length === 0}>
              <SearchEmpty />
            </Render>

            <Render if={filteredItems.length > 0}>
              <LinkList.Root>
                {filteredItems.map(({ id, displayName, entries }) => {
                  return (
                    <LinkList.Link
                      key={id}
                      onClick={() => {
                        navigateTo({
                          detail: id,
                          page: 'item-recovery',
                        })
                      }}
                    >
                      <LinkList.Title>{displayName}</LinkList.Title>

                      <LinkList.Info>
                        <Badge>
                          {entries.length}{' '}
                          {entries.length === 1 ? 'Eintrag' : 'Einträge'}
                        </Badge>
                      </LinkList.Info>
                    </LinkList.Link>
                  )
                })}
              </LinkList.Root>
            </Render>
          </Section.Body>
        </Section.Root>
      </Page.Content>
    </Page.Root>
  )
}
