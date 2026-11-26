import type { UserRole } from '@repo/api/library/entites/user/user-roles.js'
import { Badge } from '@repo/ui/components/badge.js'

export const UserRoleBadge: React.FC<{
  role: UserRole
}> = ({ role }) => {
  const roleLabels: Record<UserRole, string> = {
    ADMIN: 'admin',
    TEACHER: 'Lehrer',
    UNAUTHORIZED: '',
    USER: '',
  }

  const roleLabel = roleLabels[role]

  if (!roleLabel) {
    return null
  }

  return <Badge colorMode="brand">{roleLabel}</Badge>
}
