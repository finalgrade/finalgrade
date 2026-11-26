import type { ClassGroup } from '../class-group/class-group.js'
import type { SchoolYearId } from '../semester/school-year-id.js'
import type { Subject } from '../subject/subject.js'
import type { TeachingGroup } from '../teaching-groups/teaching-group.js'
import type { CourseSettings } from './course-settings.js'
import type { CourseConfigId } from './group-config-id.js'

export interface CourseConfig {
  id: CourseConfigId
  subjectId: Subject['id']
  schoolYearId: SchoolYearId
  classGroupId: ClassGroup['id'] | null
  teachingGroupId: TeachingGroup['id'] | null
  settings: CourseSettings
  createdAt: Date
  updatedAt: Date
}
