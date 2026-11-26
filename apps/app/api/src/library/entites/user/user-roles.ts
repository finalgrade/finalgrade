import { z } from 'zod'

export const userRoles = ['ADMIN', 'TEACHER', 'USER', 'UNAUTHORIZED'] as const
export type UserRole = (typeof userRoles)[number]

const UserRoleSchema = z.enum(userRoles)

export const UserRoleArraySchema = z.preprocess((arg) => {
  const set = new Set<UserRole>()

  const args = arg as UserRole[]

  args.forEach((role) => {
    if (userRoles.includes(role)) {
      set.add(role as UserRole)
    }
  })

  return Array.from(set).sort()
}, z.array(UserRoleSchema))
