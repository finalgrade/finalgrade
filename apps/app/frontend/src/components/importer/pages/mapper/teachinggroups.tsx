import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import { createTeachingGroupDisplayName } from '@repo/api/library/services/teaching-groups/helper.js'
import { Picker } from '@repo/ui/components/forms/inputs/picker.js'
import { Switch } from '@repo/ui/components/forms/inputs/switch.js'
import type { FC } from 'react'
import { shallow } from 'zustand/shallow'
import {
  createColumnHelper,
  DataTable,
  type DataTableFeatures,
  useTableState,
} from '@/components/data-table/index.js'
import { useEffectOnIdle } from '@/hooks/use-effect-idle.js'
import { shallowArray } from '@/lib/shallow-array.js'
import { arrowColumn } from '../../helper/shared-columns.jsx'
import { Heading } from '../../parts/header.jsx'
import {
  DeselectAllButton,
  SelectAllButton,
  ToggleShowMatches,
} from '../../parts/toolbar-items.jsx'
import {
  useImporterStore,
  useRunTeachingGroupMapper,
  useSetAllIncludeInImport,
  useSetSearchbarValue,
  useSetShowMatched,
  useUpdateEntityMapping,
} from '../../store/store.jsx'

export type TeachingGroupMapperProps = {
  children?: React.ReactNode
}

interface TableData {
  id: string
  displayName: string
  sourceDisplayName: string
  gradeLevels: string
  groupDisplayName: string
  subjectDisplayName: string
  targetId: TeachingGroup['id'] | null
  targetLabel: string
  includeImportValue: boolean
  includeImportLabel: string
}

const columnHelper = createColumnHelper<DataTableFeatures, TableData>()

const columns = [
  columnHelper.accessor('subjectDisplayName', {
    cell: (info) => info.getValue(),
    header: 'Fach',
    size: 120,
  }),
  columnHelper.accessor('gradeLevels', {
    cell: (info) => info.getValue(),
    header: 'Stufe',
    size: 120,
  }),
  columnHelper.accessor('id', {
    cell: (info) => info.getValue(),
    header: 'Quell-ID',
    size: 1,
  }),
  columnHelper.accessor('sourceDisplayName', {
    cell: (info) => info.getValue(),
    header: 'Quellname',
    size: 1,
  }),
  columnHelper.accessor('groupDisplayName', {
    cell: (info) => info.getValue(),
    header: 'Name',
    size: 120,
  }),
  arrowColumn,
  columnHelper.accessor('targetLabel', {
    cell: (info) => {
      const updateEntityMapping = useUpdateEntityMapping()
      const existingTeachingGroups = useImporterStore((state) => {
        const subjectItems = state.existing?.subjectItems

        const subjectItemMap = new Map(
          subjectItems?.map((s) => [s.subject.id, s]) ?? []
        )

        return (
          state.existing?.teachingGroups.flatMap((teachingGroup) => {
            const subjectItem = subjectItemMap.get(teachingGroup.subjectId)
            if (!subjectItem) {
              return []
            }

            const subjectDisplayName = subjectItem.subject.displayName

            const teachingGroupDisplayName = createTeachingGroupDisplayName({
              gradeLevels: teachingGroup.gradeLevels,
              subjectDisplayName,
              teachingGroupIndex: teachingGroup.index,
            })

            return {
              label: teachingGroupDisplayName,
              value: teachingGroup.id,
            }
          }) ?? []
        )
      }, shallowArray)

      const data = info.row.original

      return (
        <Picker
          className="min-w-30"
          options={existingTeachingGroups}
          placeholder="Keine"
          value={data.targetId ?? ''}
          onChange={(newId) => {
            updateEntityMapping({
              entityId: data.id,
              entityKey: 'classGroups',
              input: { targetId: newId || null },
            })
          }}
          required={false}
        />
      )
    },
    header: 'Identität',
  }),
  columnHelper.accessor('includeImportLabel', {
    cell: (info) => {
      const updateEntityMapping = useUpdateEntityMapping()
      const data = info.row.original

      return (
        <Switch
          value={data.includeImportValue}
          onChange={() => {
            updateEntityMapping({
              entityId: data.id,
              entityKey: 'classGroups',
              input: {
                includeInImport: !data.includeImportValue,
              },
            })
          }}
        />
      )
    },
    header: 'Berücksichtigen',
    size: 160,
  }),
]

export const TeachingGroupMapper: FC<TeachingGroupMapperProps> = () => {
  const runTeachingGroupMapper = useRunTeachingGroupMapper()
  const setAllIncludeInImport = useSetAllIncludeInImport()
  const setShowMatched = useSetShowMatched()
  const showMatched = useImporterStore(
    (s) => s.meta.settings.showMatched.teachingGroups
  )
  const data = useImporterStore((state) => {
    const subjectItems = state.getSubjectItems()
    const subjectItemMap = new Map(subjectItems.map((s) => [s.id, s]))

    const subjects = state.getSubjects()
    const subjectMap = new Map(subjects.map((s) => [s.id, s]))

    return state
      .getTeachingGroups()
      .filter((tg) => showMatched || tg.targetId === null)
      .map((teachingGroup) => {
        const subjectItem = subjectItemMap.get(teachingGroup.subjectItemId)

        const subjectDisplayName =
          subjectMap.get(subjectItem?.subjectId || ('' as Subject['id']))
            ?.displayName || ''

        const displayName = createTeachingGroupDisplayName({
          gradeLevels: teachingGroup.gradeLevels,
          subjectDisplayName,
          teachingGroupIndex: teachingGroup.index,
        })

        return {
          displayName,
          gradeLevels: teachingGroup.gradeLevels.join(', '),
          groupDisplayName: `${teachingGroup.index + 1}`,
          id: teachingGroup.sourceId,
          includeImportLabel: teachingGroup.includeInImport ? 'Ja' : 'Nein',
          includeImportValue: teachingGroup.includeInImport,
          sourceDisplayName: teachingGroup.sourceDisplayName,
          subjectDisplayName,
          targetId: teachingGroup.targetId,
          targetLabel: '',
        } satisfies TableData
      })
  }, shallowArray)

  useEffectOnIdle(() => {
    runTeachingGroupMapper()
  }, [runTeachingGroupMapper])

  const searchbarValue = useImporterStore(
    (s) => s.meta.settings.searchbarValue.teachingGroups,
    shallow
  )
  const setSearchbarValue = useSetSearchbarValue()
  const tableState = useTableState()

  return (
    <>
      <Heading.Root>
        <Heading.Items>
          <div>
            <Heading.Title>Kurs-Gruppen</Heading.Title>
            <Heading.Description>
              Ordne den importierten Kurs-Gruppen ihre bestehenden Identitäten
              zu.
            </Heading.Description>
          </div>
        </Heading.Items>
        <Heading.Items />
      </Heading.Root>

      <DataTable
        columns={columns}
        data={data}
        tableFilterItems={[]}
        searchBarValue={searchbarValue}
        onSearchBarValueChange={(v) => setSearchbarValue('teachingGroups', v)}
        renderMenuItems={() => (
          <>
            <ToggleShowMatches
              isChecked={showMatched}
              onChange={(value) => setShowMatched('teachingGroups', value)}
            />
            <DeselectAllButton
              onClick={() => setAllIncludeInImport('teachingGroups', false)}
            />
            <SelectAllButton
              onClick={() => setAllIncludeInImport('teachingGroups', true)}
            />
          </>
        )}
        {...tableState}
      />
    </>
  )
}
