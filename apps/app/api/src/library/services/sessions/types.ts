import type { Session } from '#api/library/entites/session/session.js'
import type { Teacher } from '#api/library/entites/teacher/teacher.js'
import type { User } from '#api/library/entites/user/user.js'

export interface ValidSession {
  id: Session['id']
  user: {
    id: User['id']
    role: User['roles']
    teacherId: Teacher['id'] | null
  }
}
