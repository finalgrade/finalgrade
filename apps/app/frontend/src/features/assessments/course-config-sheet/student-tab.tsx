import { CourseConfig } from '@/features/course/course-config/index.jsx'
import { useCourseParams } from '../hooks.js'

export const StudentsTabContent = ({ onClose }: { onClose: () => void }) => {
  const { teachingGroupId, classGroupId, subjectId } = useCourseParams()

  return (
    <CourseConfig
      classGroupId={classGroupId}
      teachingGroupId={teachingGroupId}
      subjectId={subjectId}
      onClose={onClose}
    />
  )
}
