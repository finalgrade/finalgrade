import type { User } from '../entites/user/user.js'
import { UserRoleArraySchema } from '../entites/user/user-roles.js'
import { cleanDisplayName } from './helper/clean-display-name.js'

const cleanUserRoles = (roles: User['roles']): User['roles'] => {
  const cleanRoles = UserRoleArraySchema.catch(['USER'])
    .parse(roles)
    .filter((role) => role !== 'UNAUTHORIZED')

  // make sure every user has at least the USER role
  if (!cleanRoles.includes('USER')) {
    cleanRoles.push('USER')
  }

  return cleanRoles.length > 0 ? cleanRoles : ['USER']
}

export const cleanUser = (u: User): User => {
  const email = u.email?.trim() || null

  return {
    ...u,
    email,
    name: cleanDisplayName(u.name),
    roles: cleanUserRoles(u.roles),
  }
}
