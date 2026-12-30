import type { AssessmentService } from './assessment/assessment-service.js'
import type { AuditService } from './audit/audit-service.js'
import type { BackupService } from './backup/backup-service.js'
import type { CalculationSettingsService } from './calculation-settings/calculation-service.js'
import type { ClassGroupTeacherService } from './class-group-teacher/class-group-teacher-service.js'
import type { CourseConfigService } from './course-config/course-config-service.js'
import type { CurriculumItemSemesterService } from './curriculum-item-semester/curriculum-item-semester-service.js'
import type { CurriculumItemService } from './curriculum-items/curriculum-service.js'
import type { DocumentService } from './document/document-service.js'
import type { FontService } from './font/font-service.js'
import type { GradeService } from './grade/grade-service.js'
import type { GradeScaleService } from './gradescale/gradescale-service.js'
import type { ClassGroupService } from './group/class-group-service.js'
import type { ImportService } from './import/import-service.js'
import type { ItemRecoveryService } from './item-recovery/item-recovery-service.js'
import type { SchoolYearService } from './school-year/school-year-service.js'
import type { SemesterService } from './semesters/semester-service.js'
import type { SessionService } from './sessions/session-service.js'
import type { SettingsService } from './settings/settings-service.js'
import type { SnapshotService } from './snapshot/snapshot-service.js'
import type { StudentService } from './student/student-service.js'
import type { StudentExamService } from './student-exam/student-exam-service.js'
import type { StudentExamComponentService } from './student-exam-component/student-exam-component-service.js'
import type { StudentExamSubjectService } from './student-exam-subject/student-exam-subject-service.js'
import type { StudentSemesterService } from './student-semester/student-semester-service.js'
import type { StudentSubjectAssignmentService } from './student-subject-assigments/student-subject-assignment-service.js'
import type { StudentSubjectSemesterService } from './student-subject-semester/student-subject-semester-service.js'
import type { SubjectSemesterService } from './subject-semester/subject-semester-service.js'
import type { SubjectService } from './subjects/subject-service.js'
import type { SystemService } from './system/system-service.js'
import type { TeacherService } from './teacher/teacher-service.js'
import type { TeacherSubjectAssignmentService } from './teacher-subject-assignment/teacher-subject-assignment-service.js'
import type { TeachingGroupService } from './teaching-groups/teaching-group-service.js'
import type { TemplateSemesterService } from './template-semesters/template-semester-service.js'
import type { TemplateService } from './templates/templates-service.js'
import type { TextTemplateService } from './text-templates/text-template-service.js'
import type { UploadService } from './uploads/upload-service.js'
import type { UserService } from './user/user-service.js'

export interface Library {
  schoolYearService: SchoolYearService
  assessmentService: AssessmentService
  calculationSettingsService: CalculationSettingsService
  teacherSubjectAssignmentService: TeacherSubjectAssignmentService
  curriculumItemService: CurriculumItemService
  classGroupService: ClassGroupService
  documentService: DocumentService
  templateService: TemplateService
  templateSemesterService: TemplateSemesterService
  fontService: FontService
  gradeService: GradeService
  gradeScaleService: GradeScaleService
  importService: ImportService
  itemRecoveryService: ItemRecoveryService
  semesterService: SemesterService
  sessionService: SessionService
  settingsService: SettingsService
  subjectSemesterService: SubjectSemesterService
  curriculumItemSemesterService: CurriculumItemSemesterService
  subjectService: SubjectService
  studentService: StudentService
  studentExamService: StudentExamService
  studentExamComponentService: StudentExamComponentService
  studentExamSubjectService: StudentExamSubjectService
  studentSemesterService: StudentSemesterService
  studentSubjectAssignmentService: StudentSubjectAssignmentService
  courseConfigService: CourseConfigService
  studentSubjectSemesterService: StudentSubjectSemesterService
  systemService: SystemService
  teacherService: TeacherService
  teachingGroupService: TeachingGroupService
  textTemplateService: TextTemplateService
  classGroupTeacherService: ClassGroupTeacherService
  uploadService: UploadService
  userService: UserService
  backupService: BackupService
  snapshotService: SnapshotService
  auditService: AuditService
}
