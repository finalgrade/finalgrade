import type { Assessment } from '../entites/assessment/assessment.js'
import type { Session } from '../entites/session/session.js'
import type { TeacherSubjectAssignment } from '../entites/teacher-subject-assignment/teacher-subject-assignment.js'
import type { User } from '../entites/user/user.js'
import { createPermission } from './permission-manager.js'

export const appPermissions = createPermission((ctx) => {
  const checkTeacherAssessmentPermissions = ({
    teacherSubjectAssignments,
    assessment,
  }: {
    assessment: {
      id: Assessment['id']
      subjectId: Assessment['subjectId']
      semesterId: Assessment['semesterId']
      classGroupId: Assessment['classGroupId'] | null
      teachingGroupId: Assessment['teachingGroupId'] | null
    }
    teacherSubjectAssignments: Array<
      Pick<
        TeacherSubjectAssignment,
        | 'teacherId'
        | 'semesterId'
        | 'subjectId'
        | 'classGroupId'
        | 'teachingGroupId'
      >
    >
  }) => {
    const teacherSubjectAssignment =
      teacherSubjectAssignments.find((ct) => {
        const isMatchingSemester = ct.semesterId === assessment.semesterId
        const isMatchingSubject = ct.subjectId === assessment.subjectId
        const isMatchingClassGroup =
          ct.classGroupId === assessment.classGroupId ||
          (ct.classGroupId === null && assessment.classGroupId === null)
        const isMatchingTeachingGroup =
          ct.teachingGroupId === assessment.teachingGroupId ||
          (ct.teachingGroupId === null && assessment.teachingGroupId === null)

        const isMatchingTeacherSubjectAssignmentId =
          ct.teacherId === ctx.user.teacherId

        return (
          isMatchingSemester &&
          isMatchingSubject &&
          isMatchingClassGroup &&
          isMatchingTeachingGroup &&
          isMatchingTeacherSubjectAssignmentId
        )
      }) || null

    if (teacherSubjectAssignment) {
      return true
    }

    return false
  }

  return {
    TEACHER: {
      assessmentService: {
        delete: checkTeacherAssessmentPermissions,
        list: true,
        upsert: checkTeacherAssessmentPermissions,
      },
      courseConfigService: {
        list: true,
        upsert: true,
      },
      documentService: {
        getClassGroupList: true,
        getDocumentById: true,
        getDocumentPDFsOfStudents: true,
        getStudentDocumentDataByClassGroupId: true,
      },
      gradeScaleService: {
        list: true,
      },
      gradeService: {
        list: true,
        upsert: checkTeacherAssessmentPermissions,
      },
      studentAssessmentService: {
        list: true,
      },
      studentExamComponentService: {
        delete: true,
        list: true,
        upsert: true,
      },
      studentExamService: {
        list: true,
        upsert: true,
      },
      studentExamSubjectService: {
        delete: true,
        list: true,
        upsert: true,
      },
      studentSemesterService: {
        list: true,
        upsert: true,
      },
      studentService: {
        list: true,
      },
      studentSubjectSemesterService: {
        list: true,
        upsert: true,
      },
      studentSubjectService: {
        list: true,
        upsert: true,
      },
      teacherSubjectAssignmentService: {
        list: true,
      },
      templateService: {
        getTemplateContent: true,
        list: true,
      },
      textTemplateService: {
        list: true,
      },
    },
    UNAUTHORIZED: {
      sessionService: {
        createWithPassword: true,
        createWithPasswordResetToken: true,
        getMySession: true,
        validateSessionJWT: true,
        validateSessionToken: true,
      },
      settingsService: {
        getPublicSettings: true,
      },
      systemService: {
        init: true,
      },
      uploadService: {
        // needs to be accessible without auth because the file url will be accessed by the document renderer iframe which doesn't have auth context
        // this is fine because we just use this method in the server-get-this-file by id route and
        // dont output its result to the client directly
        getFileById: true,
      },
    },
    USER: {
      calculationSettingsService: {
        list: true,
      },
      classGroupService: {
        list: true,
      },
      classGroupTeacherService: {
        list: true,
      },
      courseConfigService: {
        list: true,
      },
      curriculumItemSemesterService: {
        list: true,
      },
      curriculumItemService: {
        list: true,
      },
      fontService: {
        list: true,
      },
      semesterService: {
        list: true,
      },
      sessionService: {
        delete: ({
          sessionId,
          userSessionId,
        }: {
          sessionId: Session['id']
          userSessionId: Session['id'] | null
        }) => {
          if (!userSessionId) {
            return false
          }
          // users can only delete their own session
          return userSessionId === sessionId
        },
      },
      settingsService: {
        get: true,
      },
      subjectSemesterService: {
        list: true,
      },
      subjectService: {
        list: true,
      },
      systemService: {
        getLicense: true,
      },
      teacherService: {
        list: true,
      },
      teachingGroupService: {
        list: true,
      },
      uploadService: {
        list: true,
      },
      userService: {
        list: true,
        updatePassword: (userId: User['id'] | undefined) => {
          // users can only update their own password
          return ctx.user.id === userId
        },
      },
    },
  }
})

export type AppPermission = typeof appPermissions extends (ctx: any) => infer P
  ? P
  : never
