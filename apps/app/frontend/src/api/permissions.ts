import { PermissionManager } from '@repo/api/library/auth/permission-manager.js'
import {
  type AppPermission,
  appPermissions,
} from '@repo/api/library/auth/permissions.js'
import { useMemo } from 'react'
import { useSession } from './session.js'

export const usePermissions = (): PermissionManager<AppPermission> => {
  const { data: session } = useSession()

  return useMemo(
    () =>
      new PermissionManager(appPermissions, {
        id: session?.user.id,
        roles: session?.user.roles,
        teacherId: session?.user.teacherId,
      }),
    [session?.user.id, session?.user.teacherId, session?.user.roles]
  )
}
