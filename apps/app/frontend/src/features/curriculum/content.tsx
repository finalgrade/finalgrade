import { useLiveQuery } from '@tanstack/react-db'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { curriculumItemCollection } from '@/api/db/curriculum-item.js'
import { CreateButton } from '@/components/buttons.jsx'
import { Header } from '@/components/header.js'
import { Page } from '@/components/page.js'
import { SearchInput } from '@/components/search-input.js'
import { CurriculumItemList } from './list.js'
import { createNewCurriculumItem } from './sheets/edit-curriculum-item/use-edit-curriculum-item-sheet.js'

export const CurriculumContent = () => {
  const { data: curriculumItemIds = [] } = useLiveQuery((q) =>
    q
      .from({ curriculumItem: curriculumItemCollection })
      .select(({ curriculumItem }) => ({
        id: curriculumItem.id,
      }))
  )

  const navigate = useNavigate({
    from: '/curriculum',
  })
  const searchParams = useSearch({
    from: '/_authenticated/curriculum',
  })

  const handleSearch = (value: string) => {
    navigate({
      replace: true,
      search: (prev) => ({
        ...prev,
        searchTerm: value || undefined,
      }),
    })
  }

  return (
    <Page.Root scrollable>
      <Page.Header showBorder>
        <Header.Root>
          <Header.Row>
            <Header.Title info={`(${curriculumItemIds.length})`}>
              Lehrplan
            </Header.Title>
            <Header.Items>
              <SearchInput
                placeholder="Suche Fach"
                onChange={(val) => handleSearch(val)}
              />
              <CreateButton
                entityTypeLabel="Curriculum Fach"
                onClick={() => createNewCurriculumItem()}
              />
            </Header.Items>
          </Header.Row>
        </Header.Root>
      </Page.Header>

      <Page.Content className="py-4">
        <CurriculumItemList />
      </Page.Content>
    </Page.Root>
  )
}
