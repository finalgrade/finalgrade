import type { CurriculumItemOutput } from '@repo/api/library/services/curriculum-items/dto/curriculum-output.js'
import type { SubjectOutput } from '@repo/api/library/services/subjects/dto/output.js'
import { Button } from '@repo/ui/components/button.js'
import { Empty } from '@repo/ui/components/empty.js'
import { useMatchSorter } from '@repo/ui/hooks/use-match-sorter.js'
import { eq, inArray, useLiveQuery } from '@tanstack/react-db'
import { useSearch } from '@tanstack/react-router'
import { PiBookOpenBold, PiPencilSimple } from 'react-icons/pi'
import { unique } from 'remeda'
import { curriculumItemCollection } from '@/api/db/curriculum-item.js'
import { curriculumItemSemesterCollection } from '@/api/db/curriculum-item-semesters.js'
import { subjectCollection } from '@/api/db/subjects.js'
import { useActiveSchoolYear } from '@/api/queries.js'
import {
  createNewCurriculumItem,
  useEditCurriculumItemSheet,
} from './sheets/edit-curriculum-item/use-edit-curriculum-item-sheet.js'

const ListEntry = ({
  gradeLevels,
  curriculumItem,
  subjects,
}: {
  gradeLevels: number[]
  curriculumItem: CurriculumItemOutput
  subjects: SubjectOutput[]
}) => {
  return (
    <div className="flex size-full flex-col overflow-hidden rounded-xl border border-gray-200">
      <div className="flex-1 space-y-4 p-4">
        <header>
          <h3 className="text-lg font-semibold">
            {curriculumItem.displayName}
          </h3>
          <div className="text-sm text-gray-500">
            {curriculumItem.description ||
              subjects.map((s) => s.displayName).join(', ')}
          </div>
        </header>
        <main className="grid grid-cols-1 gap-2 text-sm text-gray-700 sm:grid-cols-2 md:grid-cols-3">
          {gradeLevels?.map((grade) => (
            <span
              key={grade}
              className="inline-block rounded-sm bg-brand-100 px-2 py-1 text-center text-xs font-medium text-brand-800"
            >
              {grade}
            </span>
          ))}
        </main>
      </div>

      <button
        type="button"
        className="flex w-full cursor-pointer items-center justify-end border-t border-gray-200 bg-gray-50 p-3 text-sm text-gray-500 transition-colors hover:text-gray-700"
        onClick={() => {
          useEditCurriculumItemSheet.open({
            curriculumItemId: curriculumItem.id,
          })
        }}
      >
        <div className="flex items-center gap-2 font-medium">
          <span>bearbeiten</span> <PiPencilSimple />
        </div>
      </button>
    </div>
  )
}

export const CurriculumItemList = () => {
  const { data: curriculumItemList = [], isReady } = useLiveQuery((q) =>
    q
      .from({ curriculumItem: curriculumItemCollection })
      .orderBy(({ curriculumItem }) => curriculumItem.displayName, 'asc')
  )

  const curriculumItemIds = curriculumItemList.map((ci) => ci.id)

  const activeSchoolYear = useActiveSchoolYear()

  const { data: curriculumItemSemesters } = useLiveQuery({
    query: (q) => {
      if (curriculumItemIds.length === 0) {
        return null
      }

      return q
        .from({ cis: curriculumItemSemesterCollection })
        .where(({ cis }) => inArray(cis.curriculumItemId, curriculumItemIds))
        .where(({ cis }) =>
          eq(cis?.schoolYearId, activeSchoolYear.schoolYearId)
        )
    },
  })

  const { data: subjects = [] } = useLiveQuery({
    query: (q) => {
      if (curriculumItemIds.length === 0) {
        return null
      }

      return q
        .from({ s: subjectCollection })
        .where(({ s }) => inArray(s.curriculumItemId, curriculumItemIds))
    },
  })

  const searchParams = useSearch({
    from: '/_authenticated/curriculum',
  })

  const filteredItems = useMatchSorter({
    items: curriculumItemList,
    keys: ['displayName', 'description'],
    searchTerm: searchParams.searchTerm || '',
  })

  return (
    <div className="flex-1">
      {isReady && curriculumItemList.length === 0 ? (
        <Empty.Root>
          <Empty.Header>
            <Empty.Icon>
              <PiBookOpenBold />
            </Empty.Icon>
            <Empty.Title>Keine Curriculum-Fächer gefunden</Empty.Title>
            <Empty.Description>
              Es wurden noch keine Curriculum-Fächer angelegt. Erstellen Sie das
              erste Fach, um den Lehrplan zu strukturieren.
            </Empty.Description>
          </Empty.Header>
          <Empty.Content>
            <Button variant="primary" onClick={createNewCurriculumItem}>
              Erstes Curriculum-Fach erstellen
            </Button>
          </Empty.Content>
        </Empty.Root>
      ) : (
        <ul className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4">
          {filteredItems.map((curriculumItem) => {
            const gradeLevels = unique(
              curriculumItemSemesters
                ?.filter(
                  (cis) =>
                    cis.curriculumItemId === curriculumItem.id && cis.active
                )
                .map((cis) => cis.gradeLevel) || []
            ).sort((a, b) => a - b)

            return (
              <li key={curriculumItem.id}>
                <ListEntry
                  curriculumItem={curriculumItem}
                  gradeLevels={gradeLevels}
                  subjects={subjects.filter(
                    (s) => s.curriculumItemId === curriculumItem.id
                  )}
                />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
