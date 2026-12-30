import { TemplateSemesterService } from '#api/library/services/template-semesters/template-semester-service.js'
import type { Context } from '../library/context/index.js'
import { AssessmentService } from '../library/services/assessment/assessment-service.js'
import { AuditService } from '../library/services/audit/audit-service.js'
import { BackupService } from '../library/services/backup/backup-service.js'
import { CalculationSettingsService } from '../library/services/calculation-settings/calculation-service.js'
import { ClassGroupTeacherService } from '../library/services/class-group-teacher/class-group-teacher-service.js'
import { CourseConfigService } from '../library/services/course-config/course-config-service.js'
import { CurriculumItemSemesterService } from '../library/services/curriculum-item-semester/curriculum-item-semester-service.js'
import { CurriculumItemService } from '../library/services/curriculum-items/curriculum-service.js'
import { DocumentService } from '../library/services/document/document-service.js'
import { FontService } from '../library/services/font/font-service.js'
import { GradeService } from '../library/services/grade/grade-service.js'
import { GradeScaleService } from '../library/services/gradescale/gradescale-service.js'
import { ClassGroupService } from '../library/services/group/class-group-service.js'
import { ImportService } from '../library/services/import/import-service.js'
import type { Library } from '../library/services/index.js'
import { ItemRecoveryService } from '../library/services/item-recovery/item-recovery-service.js'
import { SchoolYearService } from '../library/services/school-year/school-year-service.js'
import { SemesterService } from '../library/services/semesters/semester-service.js'
import { SessionService } from '../library/services/sessions/session-service.js'
import { SettingsService } from '../library/services/settings/settings-service.js'
import { SnapshotService } from '../library/services/snapshot/snapshot-service.js'
import { StudentService } from '../library/services/student/student-service.js'
import { StudentExamService } from '../library/services/student-exam/student-exam-service.js'
import { StudentExamComponentService } from '../library/services/student-exam-component/student-exam-component-service.js'
import { StudentExamSubjectService } from '../library/services/student-exam-subject/student-exam-subject-service.js'
import { StudentSemesterService } from '../library/services/student-semester/student-semester-service.js'
import { StudentSubjectAssignmentService } from '../library/services/student-subject-assigments/student-subject-assignment-service.js'
import { StudentSubjectSemesterService } from '../library/services/student-subject-semester/student-subject-semester-service.js'
import { SubjectSemesterService } from '../library/services/subject-semester/subject-semester-service.js'
import { SubjectService } from '../library/services/subjects/subject-service.js'
import { SystemService } from '../library/services/system/system-service.js'
import { TeacherService } from '../library/services/teacher/teacher-service.js'
import { TeacherSubjectAssignmentService } from '../library/services/teacher-subject-assignment/teacher-subject-assignment-service.js'
import { TeachingGroupService } from '../library/services/teaching-groups/teaching-group-service.js'
import { TemplateService } from '../library/services/templates/templates-service.js'
import { TextTemplateService } from '../library/services/text-templates/text-template-service.js'
import { UploadService } from '../library/services/uploads/upload-service.js'
import { UserService } from '../library/services/user/user-service.js'

export const createLibrary = async (ctx: Context): Promise<Library> => {
  const schoolYearService = new SchoolYearService(ctx)
  const assessmentService = new AssessmentService(ctx)
  const documentService = new DocumentService(ctx)
  const calculationSettingsService = new CalculationSettingsService(ctx)
  const textTemplateService = new TextTemplateService(ctx)
  const curriculumItemService = new CurriculumItemService(ctx)
  const classGroupService = new ClassGroupService(ctx)
  const teacherSubjectAssignmentService = new TeacherSubjectAssignmentService(
    ctx
  )
  const gradeService = new GradeService(ctx)
  const gradeScaleService = new GradeScaleService(ctx)
  const studentSubjectSemesterService = new StudentSubjectSemesterService(ctx)
  const fontService = new FontService(ctx)
  const importService = new ImportService(ctx)
  const itemRecoveryService = new ItemRecoveryService(ctx)
  const settingsService = new SettingsService(ctx)
  const semesterService = new SemesterService(ctx)
  const sessionService = new SessionService(ctx)
  const subjectSemesterService = new SubjectSemesterService(ctx)
  const curriculumItemSemesterService = new CurriculumItemSemesterService(ctx)
  const subjectService = new SubjectService(ctx)
  const studentService = new StudentService(ctx)
  const studentExamService = new StudentExamService(ctx)
  const studentExamComponentService = new StudentExamComponentService(ctx)
  const studentExamSubjectService = new StudentExamSubjectService(ctx)
  const studentSemesterService = new StudentSemesterService(ctx)
  const studentSubjectAssignmentService = new StudentSubjectAssignmentService(
    ctx
  )
  const courseConfigService = new CourseConfigService(ctx)
  const systemService = new SystemService(ctx)
  const teacherService = new TeacherService(ctx)
  const classGroupTeacherService = new ClassGroupTeacherService(ctx)
  const teachingGroupService = new TeachingGroupService(ctx)
  const templateService = new TemplateService(ctx)
  const userService = new UserService(ctx)
  const uploadService = new UploadService(ctx)
  const snapshotService = new SnapshotService(ctx)
  const backupService = new BackupService(ctx)
  const auditService = new AuditService(ctx)
  const templateSemesterService = new TemplateSemesterService(ctx)

  const lib: Library = {
    assessmentService,
    auditService,
    backupService,
    calculationSettingsService,
    classGroupService,
    classGroupTeacherService,
    courseConfigService,
    curriculumItemSemesterService,
    curriculumItemService,
    documentService,
    fontService,
    gradeScaleService,
    gradeService,
    importService,
    itemRecoveryService,
    schoolYearService,
    semesterService,
    sessionService,
    settingsService,
    snapshotService,
    studentExamComponentService,
    studentExamService,
    studentExamSubjectService,
    studentSemesterService,
    studentService,
    studentSubjectAssignmentService,
    studentSubjectSemesterService,
    subjectSemesterService,
    subjectService,
    systemService,
    teacherService,
    teacherSubjectAssignmentService,
    teachingGroupService,
    templateSemesterService,
    templateService,
    textTemplateService,
    uploadService,
    userService,
  }

  return lib
}
