import type { ItemRecoveryInput } from '@repo/api/library/services/item-recovery/dto/input.js'
import type { ListRecoveryItemsOutput } from '@repo/api/library/services/item-recovery/dto/output.js'
import { Empty } from '@repo/ui/components/empty.jsx'
import { Render } from '@repo/ui/components/render.jsx'
import { SearchEmpty } from '@repo/ui/components/search-empty.jsx'
import { Section } from '@repo/ui/components/section.js'
import { useMatchSorter } from '@repo/ui/hooks/use-match-sorter.jsx'
import { tw } from '@repo/ui/lib/tw.js'
import type { Brand } from '@repo/utils'
import { useMemo, useState } from 'react'
import { PiArrowClockwise, PiTrash } from 'react-icons/pi'
import { trpc } from '@/api/adapters/trpc.js'
import { calculationSettingsCollection } from '@/api/db/calculation-settings.js'
import { classGroupCollection } from '@/api/db/class-group.js'
import { curriculumItemCollection } from '@/api/db/curriculum-item.js'
import { semesterCollection } from '@/api/db/semester.js'
import { studentCollection } from '@/api/db/student.js'
import { teacherCollection } from '@/api/db/teacher.js'
import { userCollection } from '@/api/db/user.js'
import { useActiveSchoolYear, useItemRecoveryList } from '@/api/queries.jsx'
import { queryKeys } from '@/api/query-keys.js'
import { useAppForm } from '@/components/forms/form.js'
import { SearchInput } from '@/components/search-input.jsx'
import { formatDate } from '@/lib/date.js'
import { queryClient } from '@/provider/query.jsx'
import { Page } from '../components/page-components.js'
import { useSettingsHashRouter } from '../hash-router.js'
import { ITEM_RECOVERY_DISPLAY_NAMES } from './item-recovery-list-form.jsx'

export const ItemRecoveryDetailPage = () => {
  const navigateTo = useSettingsHashRouter((s) => s.navigateTo)
  const [searchTerm, setSearchTerm] = useState('')

  const itemRecoveryCategoryName = useSettingsHashRouter((s) =>
    s.getPageDetail('item-recovery')
  ) as keyof ListRecoveryItemsOutput

  const activeSchoolYearId = useActiveSchoolYear()

  const { data: itemRecovery } = useItemRecoveryList(
    activeSchoolYearId.schoolYearId
  )

  const items = useMemo(() => {
    if (!itemRecovery || !itemRecoveryCategoryName) {
      return []
    }

    const recoveredItems = itemRecovery[itemRecoveryCategoryName] || []
    return recoveredItems.map((item) => ({
      deletedAt: item.deletedAt,
      description: item.description,
      displayName: item.displayName,
      id: item.id as string,
    }))
  }, [itemRecovery, itemRecoveryCategoryName])

  const filteredItems = useMatchSorter({
    items,
    keys: ['displayName', 'description'],
    searchTerm,
  })

  const form = useAppForm({
    defaultValues: {
      recoverdItems: [] as string[],
    },
    onSubmit: async ({ value }) => {
      const recoverdItems = value.recoverdItems as Brand<string, any>[]

      const input: ItemRecoveryInput = {
        calculationSettingIds:
          itemRecoveryCategoryName === 'calculationSettings'
            ? recoverdItems
            : [],
        classGroupIds:
          itemRecoveryCategoryName === 'classGroups' ? recoverdItems : [],
        curriculumItemIds:
          itemRecoveryCategoryName === 'curriculumItems' ? recoverdItems : [],
        semesterIds:
          itemRecoveryCategoryName === 'semesters' ? recoverdItems : [],
        studentIds:
          itemRecoveryCategoryName === 'students' ? recoverdItems : [],
        teacherIds:
          itemRecoveryCategoryName === 'teachers' ? recoverdItems : [],
        userIds: itemRecoveryCategoryName === 'users' ? recoverdItems : [],
      }

      await trpc.itemRecovery.recover.mutate(input)

      const invalidatePromise = queryClient.invalidateQueries({
        queryKey: queryKeys.itemRecovery.list([activeSchoolYearId.schoolYearId])
          .queryKey,
      })

      const refetcher: Record<
        keyof ListRecoveryItemsOutput,
        () => Promise<any>
      > = {
        calculationSettings: () => {
          return calculationSettingsCollection.utils.refetch()
        },
        classGroups: () => {
          return classGroupCollection.utils.refetch()
        },
        curriculumItems: () => {
          return curriculumItemCollection.utils.refetch()
        },
        semesters: () => {
          return semesterCollection.utils.refetch()
        },
        students: () => {
          return studentCollection.utils.refetch()
        },
        teachers: () => {
          return teacherCollection.utils.refetch()
        },

        users: () => {
          return userCollection.utils.refetch()
        },
      }

      const refetchPromise = refetcher[itemRecoveryCategoryName]()

      await Promise.all([invalidatePromise, refetchPromise])

      form.reset()
    },
  })

  const title = ITEM_RECOVERY_DISPLAY_NAMES[itemRecoveryCategoryName]

  return (
    <Page.Root>
      <Page.Header
        title={`Papierkorb - ${title}`}
        description="Wiederherstellung von Einträgen, die in der Vergangenheit gelöscht wurden. "
      >
        <SearchInput onChange={setSearchTerm} />
      </Page.Header>
      <Page.Content>
        <Section.Root>
          <Section.Body>
            <Render if={items.length === 0}>
              <Empty.Root>
                <Empty.Header>
                  <Empty.Icon>
                    <PiTrash />
                  </Empty.Icon>

                  <Empty.Title>Keine Einträge im Papierkorb</Empty.Title>
                  <Empty.Description>
                    Es gibt keine Einträge, die wiederhergestellt werden können.
                  </Empty.Description>
                </Empty.Header>
              </Empty.Root>
            </Render>

            <Render if={items.length > 0 && filteredItems.length === 0}>
              <SearchEmpty />
            </Render>

            <Render if={filteredItems.length > 0}>
              <div className="space-y-2">
                {filteredItems.map((item) => {
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white p-2 pl-3"
                    >
                      <div>
                        <div className="font-medium">{item.displayName}</div>
                        <div className="text-gray-500">{item.description}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-sm text-gray-500">
                          {formatDate(new Date(item.deletedAt))}
                        </div>

                        <form.Subscribe
                          selector={({ values }) =>
                            values.recoverdItems.includes(item.id)
                          }
                        >
                          {(isRecoverd) => {
                            return (
                              <button
                                type="button"
                                onClick={() => {
                                  form.setFieldValue(
                                    'recoverdItems',
                                    (prev) => {
                                      const newValueSet = new Set(prev)
                                      if (newValueSet.has(item.id)) {
                                        newValueSet.delete(item.id)
                                      } else {
                                        newValueSet.add(item.id)
                                      }
                                      return Array.from(newValueSet)
                                    }
                                  )
                                }}
                                className={tw(
                                  'flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium',
                                  'border border-transparent transition-colors hover:border-gray-300 hover:bg-gray-50'
                                )}
                              >
                                <Render if={!isRecoverd}>
                                  wiederherstellen
                                </Render>
                                <Render if={isRecoverd}>
                                  <PiArrowClockwise /> rückgängig
                                </Render>
                              </button>
                            )
                          }}
                        </form.Subscribe>
                      </div>
                    </div>
                  )
                })}
              </div>
            </Render>
          </Section.Body>
        </Section.Root>
      </Page.Content>

      <Page.Footer form={form as any} />
    </Page.Root>
  )
}
