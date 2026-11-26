import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import type { SubjectItemId } from '@repo/api/library/services/import/dto/output.js'
import type {
  SourceCourseId,
  SourceTeachingGroupId,
} from '@repo/api/library/services/import/importer/types.js'
import { Picker } from '@repo/ui/components/forms/inputs/picker.js'
import { Switch } from '@repo/ui/components/forms/inputs/switch.js'
import type { FC } from 'react'
import { first } from 'remeda'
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
  useRunCourseToSubjectMapper,
  useSetAllIncludeInImport,
  useSetSearchbarValue,
  useSetShowMatched,
  useUpdateCourseToSubjectMapping,
} from '../../store/store.jsx'

export type SubjectMapperProps = {
  children?: React.ReactNode
}

interface TableData {
  id: SourceCourseId
  gradeLevel: string
  groupDisplayName: string
  subjectDisplayName: string
  targetSubjectItemId: SubjectItemId | null
  targetSubjectLabel: string
  includeImportValue: boolean
  includeImportLabel: string
}

const columnHelper = createColumnHelper<DataTableFeatures, TableData>()

const columns = [
  columnHelper.accessor('subjectDisplayName', {
    cell: (info) => info.getValue(),
    header: 'Fach',
    size: 1,
  }),
  columnHelper.accessor('gradeLevel', {
    cell: (info) => info.getValue(),
    header: 'Stufe',
    size: 120,
  }),
  columnHelper.accessor('groupDisplayName', {
    cell: (info) => info.getValue(),
    header: 'Gruppenname',
    size: 2,
  }),
  arrowColumn,
  columnHelper.accessor('targetSubjectLabel', {
    cell: (info) => {
      const updateCourseToSubjectMapping = useUpdateCourseToSubjectMapping()
      const subjects = useImporterStore((state) => {
        return (
          state.existing?.subjectItems
            .map((subject) => ({
              label: subject.displayName,
              value: subject.id,
            }))
            .toSorted((a, b) => a.label.localeCompare(b.label)) ?? []
        )
      }, shallowArray)

      const data = info.row.original

      return (
        <Picker
          options={subjects}
          value={data.targetSubjectItemId ?? ''}
          onChange={(newId) => {
            updateCourseToSubjectMapping({
              courseSourceId: data.id,
              input: {
                subjectItemTargetId: (newId as SubjectItemId) || null,
              },
            })
          }}
          required={false}
        />
      )
    },
    header: 'Identität',
    size: 2,
  }),
  columnHelper.accessor('includeImportLabel', {
    cell: (info) => {
      const updateCourseToSubjectMapping = useUpdateCourseToSubjectMapping()
      const data = info.row.original

      return (
        <Switch
          value={data.includeImportValue}
          onChange={() => {
            updateCourseToSubjectMapping({
              courseSourceId: data.id,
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

export const CourseToSubjectMapper: FC<SubjectMapperProps> = () => {
  const runCourseToSubjectMapper = useRunCourseToSubjectMapper()
  const setAllIncludeInImport = useSetAllIncludeInImport()
  const setShowMatched = useSetShowMatched()
  const showMatched = useImporterStore(
    (s) => s.meta.settings.showMatched.courseToSubject
  )
  const data = useImporterStore((state) => {
    const classGroups = state.getClassGroups()
    const classGroupMap = new Map(
      classGroups
        .filter((cg) => cg.includeInImport && cg.targetId)
        .map((cg) => [cg.id, cg])
    )

    const teachingGroups = state.getTeachingGroups()
    const teachingGroupBySourceIdMap = new Map(
      teachingGroups
        .filter((tg) => tg.includeInImport && tg.targetId)
        .map((tg) => [tg.sourceId, tg])
    )

    const subjects = state.getSubjects()
    const subjectMap = new Map(
      subjects
        .filter((sn) => sn.includeInImport && sn.targetId)
        .map((sn) => [sn.id, sn])
    )

    const rawTeachingGroupByCourseIdMap = new Map<
      SourceCourseId,
      Array<SourceTeachingGroupId>
    >()

    state.entities.courses.raw.forEach((course) => {
      if (course.groupingMode === 'group' && course.teachingGroupId) {
        rawTeachingGroupByCourseIdMap
          .getOrInsert(course.id, [])
          .push(course.teachingGroupId)
      }
    })

    return state.getCourses().flatMap((course) => {
      if (!showMatched && course.targetSubjectItemId !== null) {
        return []
      }
      const subject = subjectMap.get(course.subjectId)

      if (!subject) {
        return []
      }

      let groupDisplayName = ''

      if (course.groupingMode === 'class') {
        const group = classGroupMap.get(
          course.classGroupId || ('' as ClassGroup['id'])
        )
        if (group?.includeInImport === false) {
          return []
        }

        groupDisplayName = group
          ? createClassGroupDisplayName({
              gradeLevel: group.gradeLevel,
              index: group.index,
            })
          : 'unbekannt'
      } else {
        const rawTeachingGroupIds =
          rawTeachingGroupByCourseIdMap.get(course.sourceId) || []

        const rawTeachingGroups = rawTeachingGroupIds.flatMap((tgId) =>
          teachingGroupBySourceIdMap.get(tgId)
        )

        const rawTeachingGroup = first(rawTeachingGroups) || null

        groupDisplayName =
          rawTeachingGroup?.sourceDisplayName || 'unbekannte Gruppe'
      }

      return {
        gradeLevel: course.gradeLevel?.toString() || '',
        groupDisplayName,
        id: course.sourceId,
        includeImportLabel: course.includeInImport ? 'Ja' : 'Nein',
        includeImportValue: course.includeInImport,
        subjectDisplayName: subject.displayName,
        targetSubjectItemId: course.targetSubjectItemId,
        targetSubjectLabel: '',
      } satisfies TableData
    })
  }, shallowArray)

  useEffectOnIdle(() => {
    runCourseToSubjectMapper()
  }, [runCourseToSubjectMapper])

  const searchbarValue = useImporterStore(
    (s) => s.meta.settings.searchbarValue.courseToSubject,
    shallow
  )
  const setSearchbarValue = useSetSearchbarValue()
  const tableState = useTableState()

  return (
    <>
      <Heading.Root>
        <Heading.Items>
          <div>
            <Heading.Title>Kurse</Heading.Title>
            <Heading.Description>
              Ordne den importierten Kursen dem Curriculum zu.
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
        onSearchBarValueChange={(v) => setSearchbarValue('courseToSubject', v)}
        renderMenuItems={() => (
          <>
            <ToggleShowMatches
              isChecked={showMatched}
              onChange={(value) => setShowMatched('courseToSubject', value)}
            />
            <DeselectAllButton
              onClick={() => setAllIncludeInImport('courses', false)}
            />
            <SelectAllButton
              onClick={() => setAllIncludeInImport('courses', true)}
            />
          </>
        )}
        {...tableState}
      />
    </>
  )
}
