import type { UserRole } from '@repo/api/library/entites/user/user-roles.js'
import type { UserOutput } from '@repo/api/library/services/user/outputs/user.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { Button } from '@repo/ui/components/button.js'
import { Empty } from '@repo/ui/components/empty.js'
import { Switch } from '@repo/ui/components/forms/inputs/switch.js'
import { SYMBOLS } from '@repo/utils'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { useNavigate, useSearch } from '@tanstack/react-router'
import type { SortingState } from '@tanstack/react-table'
import React, { useMemo } from 'react'
import {
  PiGearBold,
  PiIdentificationBadgeBold,
  PiPencilSimpleLine,
  PiPower,
  PiUserBold,
} from 'react-icons/pi'
import { teacherCollection } from '@/api/db/teacher.js'
import { createUserTransaction, userCollection } from '@/api/db/user.js'
import { usePermissions } from '@/api/permissions.js'
import { BulkActionBar } from '@/components/data-table/bulk-actions-bar/index.js'
import { createDataTableFilterItems } from '@/components/data-table/data-table-filter/index.js'
import { fuzzySort } from '@/components/data-table/helper.js'
import {
  createColumnHelper,
  DataTable,
  type DataTableFeatures,
} from '@/components/data-table/index.js'
import { EMPTY_SORTING_STATE } from '@/components/data-table/types.js'
import { formatDateTime } from '@/lib/date.js'
import {
  searchBarValueToSearchParams,
  searchParamsToSearchBarValue,
} from '@/lib/router-helper.js'
import {
  createNewUser,
  useEditUserSheet,
} from './sheets/edit-user-sheet/use-edit-user-sheet.js'

interface UserTableItem {
  id: UserOutput['id']
  name: string
  teacherName: string
  teacherFirstName: string
  teacherLastName: string
  active: boolean
  roles: UserOutput['roles']
  lastLoginAt: string | null
}

const columnHelper = createColumnHelper<DataTableFeatures, UserTableItem>()

const columns = [
  columnHelper.accessor('name', {
    cell: (info) => info.getValue(),
    header: () => 'Name',
    meta: {
      headerIcon: <PiUserBold />,
    },
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('teacherName', {
    cell: (info) => info.getValue(),
    header: () => 'Lehrkraft',
    meta: {
      headerIcon: <PiIdentificationBadgeBold />,
    },
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('active', {
    cell: (info) => {
      const val = info.getValue()

      const permissions = usePermissions()

      return (
        <Switch
          value={val}
          onChange={(nextVal) => {
            const userId = info.row.original.id
            userCollection.update(userId, (draft) => {
              draft.active = nextVal
            })
          }}
          disabled={!permissions.checkPermission('userService', 'upsert')}
        />
      )
    },
    header: () => 'Aktiv',
    size: 100,
  }),
  columnHelper.accessor('lastLoginAt', {
    cell: (info) => {
      const val = info.getValue()
      if (!val) {
        return SYMBOLS.none
      }
      return formatDateTime(new Date(val))
    },
    header: () => 'Letzter Login',
    size: 160,
    sortFn: fuzzySort,
  }),
  columnHelper.display({
    cell: (info) => {
      const user = info.row.original
      return (
        <div className="flex w-full justify-end">
          <button
            type="button"
            onClick={() => {
              useEditUserSheet.open({
                tabId: 'general',
                userId: user.id,
              })
            }}
            className="flex items-center gap-1 rounded-sm border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 hover:border-gray-400 hover:bg-gray-50"
          >
            <PiPencilSimpleLine /> Bearbeiten
          </button>
        </div>
      )
    },
    header: () => 'Aktionen',
    id: 'actions',
    meta: {
      headerIcon: <PiGearBold />,
    },
    size: 120,
  }),
]

const userTableFilterItems = createDataTableFilterItems<UserTableItem>([
  {
    getUniqueValue: (data) => {
      return {
        uniqueValue: data.name,
      }
    },
    label: 'Name',
    type: 'string',
  },
  {
    getUniqueValue: (data) => {
      return {
        uniqueValue: data.active,
      }
    },
    label: 'Aktivität',
    type: 'boolean',
    valueLabels: {
      false: 'Inaktiv',
      true: 'Aktiv',
    },
  },
  {
    getUniqueValue: (data) => {
      const relevantRoles: UserRole[] = ['ADMIN', 'TEACHER']

      return data.roles
        .filter((r) => relevantRoles.includes(r))
        .map((r) => ({
          uniqueValue: r,
        }))
    },
    label: 'Rolle',
    type: 'string',
  },
  {
    getUniqueValue: (data) => {
      return {
        uniqueValue: data.teacherFirstName,
      }
    },
    label: 'Vorname',
    type: 'string',
  },
  {
    getUniqueValue: (data) => {
      return {
        uniqueValue: data.teacherLastName,
      }
    },
    label: 'Nachname',
    type: 'string',
  },
])

export const UserTable: React.FC = () => {
  const navigate = useNavigate({
    from: '/users',
  })

  const searchParams = useSearch({
    from: '/_authenticated/users',
  })

  const sorting: SortingState = searchParams.sort
    ? searchParams.sort
    : EMPTY_SORTING_STATE

  const { data: users = [], isReady } = useLiveQuery((q) =>
    q
      .from({ user: userCollection })
      .leftJoin({ teacher: teacherCollection }, ({ teacher, user }) =>
        eq(teacher.userId, user.id)
      )
      .orderBy(({ user }) => user.name, 'asc')
  )

  const data = useMemo(
    () =>
      users.map(({ user, teacher }) => ({
        active: user.active,
        id: user.id,
        lastLoginAt: user.lastLoginAt,
        name: user.name,
        roles: user.roles,
        teacherFirstName: teacher?.firstName || '',
        teacherLastName: teacher?.lastName || '',
        teacherName: teacher ? `${teacher.firstName} ${teacher.lastName}` : '',
      })) satisfies UserTableItem[],
    [users]
  )

  if (isReady && data.length === 0) {
    return (
      <Empty.Root>
        <Empty.Header>
          <Empty.Icon>
            <PiUserBold />
          </Empty.Icon>
          <Empty.Title>Keine Benutzer gefunden</Empty.Title>
          <Empty.Description>
            Es wurden keine Benutzer gefunden. Bitte erstellen Sie einen neuen
            Benutzer.
          </Empty.Description>
        </Empty.Header>
        <Empty.Content>
          <Button
            variant="primary"
            onClick={() => {
              createNewUser()
            }}
          >
            Ersten Benutzer erstellen
          </Button>
        </Empty.Content>
      </Empty.Root>
    )
  }

  return (
    <DataTable
      columns={columns}
      tableFilterItems={userTableFilterItems}
      searchBarValue={searchParamsToSearchBarValue(searchParams)}
      onSearchBarValueChange={(nextSearchBarValue) => {
        navigate({
          replace: true,
          search: (prev) => ({
            ...prev,
            ...searchBarValueToSearchParams(nextSearchBarValue),
          }),
        })
      }}
      sorting={sorting}
      enableSelection
      data={data}
      onSortingChange={(newSort) => {
        navigate({
          search: (prev) => ({ ...prev, sort: newSort }),
        })
      }}
    >
      {({ selectedRows, table }) => {
        return (
          <BulkActionBar.Root table={table} selectedRows={selectedRows}>
            <BulkActionBar.Actions>
              <BulkActionBar.ActionItemButton
                icon={<PiPower />}
                onClick={async () => {
                  const tx = createUserTransaction()

                  await tx
                    .mutate(() => {
                      selectedRows.forEach((row) => {
                        userCollection.update(row.id, (draft) => {
                          draft.active = true
                        })
                      })
                    })
                    .commit()
                  table.resetRowSelection()
                }}
              >
                Aktivieren
              </BulkActionBar.ActionItemButton>
              <BulkActionBar.ActionItemButton
                icon={<PiPower />}
                onClick={async () => {
                  const tx = createUserTransaction()

                  await tx
                    .mutate(() => {
                      selectedRows.forEach((row) => {
                        userCollection.update(row.id, (draft) => {
                          draft.active = false
                        })
                      })
                    })
                    .commit()
                  table.resetRowSelection()
                }}
              >
                Deaktivieren
              </BulkActionBar.ActionItemButton>
            </BulkActionBar.Actions>
            <BulkActionBar.Delete
              onClick={() => {
                showAlertDialog({
                  description: `Sind Sie sicher, dass Sie diese ${selectedRows.length} Benutzer löschen möchten?`,
                  onConfirm: async () => {
                    await userCollection.delete(
                      selectedRows.map((row) => row.id)
                    )
                    table.resetRowSelection()
                  },
                  title: 'Benutzer löschen',
                })
              }}
            />
          </BulkActionBar.Root>
        )
      }}
    </DataTable>
  )
}
