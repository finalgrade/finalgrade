import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { Teacher } from '@repo/api/library/entites/teacher/teacher.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import type {
  SourceCourseId,
  SourceCourseSemesterId,
} from '@repo/api/library/services/import/importer/types.js'
import { createTeachingGroupDisplayName } from '@repo/api/library/services/teaching-groups/helper.js'
import { Switch } from '@repo/ui/components/forms/inputs/switch.js'
import { type FC, useEffect } from 'react'
import { shallow } from 'zustand/shallow'
import {
  createColumnHelper,
  DataTable,
  type DataTableFeatures,
  useTableState,
} from '@/components/data-table/index.js'
import { TeacherSubjectBasePicker } from '@/components/forms/inputs/teacher-subject-picker-base.jsx'
import { shallowArray } from '@/lib/shallow-array.js'
import { Heading } from '../../parts/header.jsx'
import {
  DeselectAllButton,
  SelectAllButton,
} from '../../parts/toolbar-items.jsx'
import {
  useImporterStore,
  useIncludeEntityInExport,
  useSetAllIncludeInExport,
  useSetSearchbarValue,
  useUpdateEntityOverrides,
} from '../../store/store.jsx'

export type SubjectTeacherSelectorProps = {
  children?: React.ReactNode
}

interface TableData {
  id: SourceCourseId
  courseTeacherSourceIds: SourceCourseSemesterId[]
  teachers: Array<{
    semesterId: Semester['id']
    teacherId: Teacher['id']
  }>
  subjectDisplayName: string
  subjectId: Subject['id']
  groupDisplayName: string
  gradeLevel: number | null
  includeInExport: boolean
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
    header: 'Gruppe',
    size: 1,
  }),
  columnHelper.accessor('teachers', {
    cell: (info) => {
      const updateEntityOverrides = useUpdateEntityOverrides()
      const data = info.row.original

      const semesters = useImporterStore((state) => {
        return (
          state.existing?.semesters.map((s, i) => ({
            id: s.id,
            index: i,
          })) || []
        )
      }, shallowArray)

      const teachers = useImporterStore((state) => {
        return state.getEffectiveTeachers().map((t) => ({
          firstName: t.firstName,
          id: t.id,
          lastName: t.lastName,
          subjectIds: t.subjectIds,
        }))
      }, shallowArray)

      return (
        <TeacherSubjectBasePicker
          teachers={teachers}
          semesters={semesters}
          subjectId={data.subjectId}
          defaultSelectedTeachers={data.teachers}
          value={data.teachers}
          onChange={(value) => {
            updateEntityOverrides({
              batch: data.courseTeacherSourceIds.flatMap((sourceId, i) => {
                const t = value[i]
                if (!t) {
                  return []
                }
                return [
                  {
                    entityId: sourceId,
                    overrides: {
                      semesterId: t.semesterId,
                      teacherRefId: t.teacherId,
                    },
                  },
                ]
              }),
              entityKey: 'courseSemesters',
            })
          }}
        />
      )
    },
    enableSorting: false,
    header: 'Lehrer',
    size: 3,
  }),
  columnHelper.accessor('includeInExport', {
    cell: (info) => {
      const updateEntityOverrides = useUpdateEntityOverrides()
      return (
        <Switch
          value={info.getValue()}
          onChange={(isChecked) => {
            updateEntityOverrides({
              batch: info.row.original.courseTeacherSourceIds.map(
                (sourceId) => ({
                  entityId: sourceId,
                  overrides: { includeInExport: isChecked },
                })
              ),
              entityKey: 'courseSemesters',
            })
          }}
        />
      )
    },
    enableSorting: false,
    header: 'Importieren',
    size: 120,
  }),
]

export const SubjectTeacherSelector: FC<SubjectTeacherSelectorProps> = () => {
  const includeEntityInExport = useIncludeEntityInExport()
  const setAllIncludeInExport = useSetAllIncludeInExport()
  const tableData = useImporterStore((state) => {
    const subjectTeachers = state.getSubjectTeachers()

    const classGroups = state.getEffectiveClassGroups()
    const classGroupMap = new Map(
      classGroups
        .filter((cg) => cg.includeInImport && cg.targetId)
        .map((cg) => [cg.targetId, cg])
    )

    const subjects = state.getSubjects()
    const subjectMap = new Map(
      subjects
        .filter((sn) => sn.includeInImport && sn.targetId)
        .map((s) => [s.targetId, s])
    )

    const teachingGroups = state.getEffectiveTeachingGroups()

    const teachingGroupMap = new Map(teachingGroups.map((tg) => [tg.id, tg]))

    const courses = state
      .getCourses()
      .filter((c) => c.targetSubjectItemId && c.includeInImport)

    return courses.flatMap((course) => {
      const subject = subjectMap.get(course.subjectId)

      if (!subject) {
        return []
      }

      let groupDisplayName = ''

      if (course.groupingMode === 'class') {
        const group = classGroupMap.get(
          course.classGroupId || ('' as ClassGroup['id'])
        )
        if (!group) {
          return []
        }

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
        const teachingGroup =
          teachingGroupMap.get(
            course.teachingGroupId || ('' as TeachingGroup['id'])
          ) || null

        if (!teachingGroup) {
          return []
        }
        if (teachingGroup?.includeInExport === false) {
          return []
        }

        groupDisplayName = createTeachingGroupDisplayName({
          gradeLevels: teachingGroup.gradeLevels,
          subjectDisplayName: subject.displayName,
          teachingGroupIndex: teachingGroup?.index || 0,
        })
      }

      const courseTeachers = subjectTeachers.filter(
        (st) =>
          st.subjectItemId === course.targetSubjectItemId &&
          st.classGroupId === course.classGroupId &&
          st.teachingGroupId === course.teachingGroupId
      )

      return {
        courseTeacherSourceIds: courseTeachers.map((t) => t.sourceId),
        gradeLevel: course.gradeLevel,
        groupDisplayName,
        id: course.sourceId,
        includeInExport: courseTeachers[0]?.includeInExport || false,
        subjectDisplayName: subject.displayName,
        subjectId: course.subjectId,
        teachers: courseTeachers.map((t) => ({
          semesterId: t.semesterId,
          teacherId: t.teacherId,
        })),
      } satisfies TableData
    })
  }, shallowArray)

  useEffect(() => {
    includeEntityInExport('courseSemesters', true)
  }, [includeEntityInExport])

  const searchbarValue = useImporterStore(
    (s) => s.meta.settings.searchbarValue.subjectTeachers,
    shallow
  )
  const setSearchbarValue = useSetSearchbarValue()
  const tableState = useTableState()

  return (
    <>
      <Heading.Root>
        <Heading.Items>
          <div>
            <Heading.Title>Kurszuordnungen auswählen</Heading.Title>
            <Heading.Description>
              Wähle aus, welche Kurszuordnungen importiert werden sollen und
              passe die Daten an.
            </Heading.Description>
          </div>
        </Heading.Items>
        <Heading.Items />
      </Heading.Root>
      <DataTable
        columns={columns}
        data={tableData}
        tableFilterItems={[]}
        searchBarValue={searchbarValue}
        onSearchBarValueChange={(v) => setSearchbarValue('subjectTeachers', v)}
        renderMenuItems={() => (
          <>
            <DeselectAllButton
              onClick={() => setAllIncludeInExport('courseSemesters', false)}
            />
            <SelectAllButton
              onClick={() => setAllIncludeInExport('courseSemesters', true)}
            />
          </>
        )}
        {...tableState}
      />
    </>
  )
}
