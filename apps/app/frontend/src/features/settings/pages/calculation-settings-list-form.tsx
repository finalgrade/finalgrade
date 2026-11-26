import { DEFAULT_CALCULATION_CONFIG } from '@repo/api/library/entites/calculation-settings/default-calculation-settings.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { Render } from '@repo/ui/components/render.jsx'
import { SearchEmpty } from '@repo/ui/components/search-empty.jsx'
import { Section } from '@repo/ui/components/section.js'
import { useMatchSorter } from '@repo/ui/hooks/use-match-sorter.jsx'
import { createNanoId, mergeDefaults } from '@repo/utils'
import { useLiveQuery } from '@tanstack/react-db'
import { useState } from 'react'
import { PiPlus } from 'react-icons/pi'
import { calculationSettingsCollection } from '@/api/db/calculation-settings.js'
import { gradeScaleCollection } from '@/api/db/gradescale.js'
import { useCalculationSettingList } from '@/api/queries.jsx'
import { SearchInput } from '@/components/search-input.js'
import { LinkList, Page } from '../components/page-components.js'
import { useSettingsHashRouter } from '../hash-router.js'

export const CalculationSettingsIndexPage = () => {
  const navigateTo = useSettingsHashRouter((s) => s.navigateTo)
  const [searchTerm, setSearchTerm] = useState('')

  const { data: calculationSettings = [] } = useCalculationSettingList()

  const { data: defaultGradeScale } = useLiveQuery({ query: (q) => {
    return q.from({ s: gradeScaleCollection }).findOne()
  } })

  const filteredItems = useMatchSorter({
    items: calculationSettings,
    keys: ['displayName'],
    searchTerm,
  })

  const handleCreateCalculationSettings = async () => {
    const id = createNanoId()

    const tx = calculationSettingsCollection.insert({
      config: mergeDefaults(DEFAULT_CALCULATION_CONFIG, {}),
      displayName: 'Neue Berechnungseinstellungen',
      gradeScaleId: defaultGradeScale?.id || '',
      id,
    })

    navigateTo({ detail: id, page: 'calculation-settings' })
  }

  return (
    <Page.Root>
      <Page.Header
        title="Berechnungseinstellungen"
        description="Verwalte hier die Berechnungseinstellungen für die Dokument-Generierung"
      >
        <SearchInput onChange={setSearchTerm} />
        <IconButton
          label="Berechnungseinstellungen erstellen"
          onClick={handleCreateCalculationSettings}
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
                {filteredItems?.map((calculationSetting) => (
                  <LinkList.Link
                    key={calculationSetting.id}
                    onClick={() => {
                      navigateTo({
                        detail: calculationSetting.id,
                        page: 'calculation-settings',
                      })
                    }}
                  >
                    <LinkList.Title>
                      {calculationSetting.displayName}
                    </LinkList.Title>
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
