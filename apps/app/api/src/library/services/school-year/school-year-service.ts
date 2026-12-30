import { createNanoId, mergeDefaults, SystemError } from '@repo/utils'
import { produce } from 'immer'
import { first, last } from 'remeda'
import { cleanClassGroup } from '#api/library/cleaner/class-group.js'
import { cleanClassGroupTeacher } from '#api/library/cleaner/class-group-teacher.js'
import { cleanSemester } from '#api/library/cleaner/semester.js'
import { cleanStudentSemester } from '#api/library/cleaner/student-semesters.js'
import { cleanStudentSubjectSemester } from '#api/library/cleaner/student-subject-semester.js'
import { cleanSubjectSemester } from '#api/library/cleaner/subject-semester.js'
import { cleanStudentSubjectAssignment } from '#api/library/cleaner/subject-student.js'
import { cleanTeachingGroup } from '#api/library/cleaner/teaching-group.js'
import { cleanTemplateSemester } from '#api/library/cleaner/template-semester.js'
import type { Context } from '#api/library/context/index.js'
import type { ClassGroup } from '#api/library/entites/class-group/class-group.js'
import { DEFAULT_CLASS_GROUP_SEMESTER_CONFIG } from '#api/library/entites/class-group/class-group-semester-config.js'
import { createClassGroupTeacherId } from '#api/library/entites/class-group-teacher/class-group-teacher.js'
import type { CurriculumItemSemester } from '#api/library/entites/curriculum-item-semester/curriculum-item-semester.js'
import { createCurriculumItemSemesterId } from '#api/library/entites/curriculum-item-semester/curriculum-item-semester-id.js'
import type { GradeLevel } from '#api/library/entites/gradelevel/gradelevel.js'
import { createSemesterDisplayName } from '#api/library/entites/semester/helper/semester-displayname.js'
import type { SchoolYearId } from '#api/library/entites/semester/school-year-id.js'
import type { Semester } from '#api/library/entites/semester/semester.js'
import { DEFAULT_SEMESTER_SETTINGS } from '#api/library/entites/semester/semester-settings.js'
import type { Student } from '#api/library/entites/student/student.js'
import {
  createStudentSemesterId,
  type StudentSemester,
} from '#api/library/entites/student-semester/student-semester.js'
import {
  DEFAULT_STUDENT_SEMESTER_CONFIG,
  type StudentSemesterConfig,
} from '#api/library/entites/student-semester/student-semester-config.js'
import { createStudentSubjectAssignmentId } from '#api/library/entites/student-subject-assignment/subject-assignment.js'
import { STUDENT_SUBJECT_SEMESTER_GRADES_DEFAULTS } from '#api/library/entites/student-subject-semester/grades.js'
import { createStudentSubjectSemesterId } from '#api/library/entites/student-subject-semester/student-subject-semester-id.js'
import { createSubjectSemesterId } from '#api/library/entites/subject-semester/subject-semester-id.js'
import type { Teacher } from '#api/library/entites/teacher/teacher.js'
import type { TeachingGroup } from '#api/library/entites/teaching-groups/teaching-group.js'
import type { Template } from '#api/library/entites/templates/template.js'
import { getCurrentSemester } from '../semesters/helper.js'
import type { StudentSemsterTemplateOptionOverrides } from '../student-semester/helper/parse-template-options.js'
import type { CreateSchoolYearInput } from './dto/input.js'
import { createNextYearTemplateOptionValues } from './helper/create-next-year-template-settings.js'
import { sortSemesters } from './helper/sort-semesters.js'

export class SchoolYearService {
  public constructor(private ctx: Context) {
    this.ctx = ctx
  }

  public async createSchoolYear(
    input: CreateSchoolYearInput
  ): Promise<SchoolYearId> {
    const existingSemesters = await this.ctx.store.semesters.getAll()

    const currentSemester = getCurrentSemester(existingSemesters, new Date())

    if (!currentSemester) {
      throw new SystemError('No current semester found.', 'NOT_FOUND')
    }

    const sourceSchoolYearId = currentSemester.schoolYearId
    const targetSchoolYearId = (sourceSchoolYearId + 1) as SchoolYearId

    const newSemesterIdsAreUnique = input.semesters.every((semester) =>
      existingSemesters.every(
        (existingSemester) => existingSemester.id !== semester.id
      )
    )

    if (!newSemesterIdsAreUnique) {
      throw new SystemError(
        'One or more semester IDs in the input already exist in the database. Please ensure that all semester IDs are unique.',
        'BAD_REQUEST'
      )
    }

    const semesterIdsAreUnique =
      new Set(input.semesters.map((s) => s.id)).size === input.semesters.length

    if (!semesterIdsAreUnique) {
      throw new SystemError(
        'One or more semester IDs in the input are not unique. Please ensure that all semester IDs are unique.',
        'BAD_REQUEST'
      )
    }

    const sourceSchoolYearSemesters = existingSemesters.filter(
      (semester) => semester.schoolYearId === sourceSchoolYearId
    )

    const sourceSchoolYearSemesterMap = new Map<Semester['id'], Semester>()
    sourceSchoolYearSemesters.forEach((semester) => {
      sourceSchoolYearSemesterMap.set(semester.id, semester)
    })

    const sourceSchoolYearSemestersIds = sourceSchoolYearSemesters.map(
      (semester) => semester.id
    )

    const [
      existingClassGroups,
      existingStudentSubjectAssignments,
      existingStudentSubjectSemesters,
      existingStudentSemesters,
      existingCurriculumItemSemesters,
      existingSubjectSemesters,
      existingSubjects,
      existingTeachingGroups,
      existingClassGroupTeachers,
      templates,
      existingTemplateSemesters,
    ] = await Promise.all([
      this.ctx.store.classGroups.getAll({
        schoolYearIds: [sourceSchoolYearId],
      }),
      this.ctx.store.studentSubjectAssignments.getAll({
        semesterIds: sourceSchoolYearSemestersIds,
      }),
      this.ctx.store.studentSubjectSemesters.getAll({
        semesterIds: sourceSchoolYearSemestersIds,
      }),
      this.ctx.store.studentSemesters.getAll({
        semesterIds: sourceSchoolYearSemestersIds,
      }),
      this.ctx.store.curriculumItemSemesters.getAll({
        semesterIds: sourceSchoolYearSemestersIds,
      }),
      this.ctx.store.subjectSemesters.getAll({
        semesterIds: sourceSchoolYearSemestersIds,
      }),
      this.ctx.store.subjects.getAll(),
      this.ctx.store.teachingGroups.getAll({
        schoolYearIds: [sourceSchoolYearId],
      }),
      this.ctx.store.classGroupTeachers.getAll({
        semesterIds: sourceSchoolYearSemestersIds,
      }),
      this.ctx.store.templates.getAll(),
      this.ctx.store.templateSemesters.getAll({
        semesterIds: sourceSchoolYearSemestersIds,
      }),
    ])

    const now = new Date().toISOString()

    await this.ctx.store.transactions.start(async () => {
      if (sourceSchoolYearSemesters.length === 0) {
        throw new SystemError(
          `No semesters found for the source school year ID ${sourceSchoolYearId}.`,
          'NOT_FOUND'
        )
      }

      const someSemesterHasNextSchoolYearId = existingSemesters.some(
        (semester) => semester.schoolYearId === targetSchoolYearId
      )

      if (someSemesterHasNextSchoolYearId) {
        throw new SystemError(
          `A semester with the next school year ID ${targetSchoolYearId} already exists.`,
          'BAD_REQUEST'
        )
      }

      const sortedSourceSemesters = sourceSchoolYearSemesters.toSorted(
        (a, b) => new Date(a.endsAt).getTime() - new Date(b.endsAt).getTime()
      )

      const lastSourceSemester = last(sortedSourceSemesters)

      if (!lastSourceSemester) {
        throw new SystemError('No source semester found.', 'NOT_FOUND')
      }

      const lastSourceSemesterId = lastSourceSemester.id

      // create semesters
      const _upsertedNewSemesters = await this.ctx.store.semesters.upsert(
        input.semesters.toSorted(sortSemesters).map((semester, index) =>
          cleanSemester({
            createdAt: new Date(),
            dateOfReportIssue: semester.dateOfReportIssue || null,
            deletedAt: null,
            displayName:
              semester.displayName || createSemesterDisplayName(index),
            endsAt: semester.endsAt,
            gradeLevelConfigByTrack: semester.gradeLevelConfigByTrack,
            id: semester.id,
            schoolYearId: targetSchoolYearId,
            settings: lastSourceSemester.settings,
            startsAt: semester.startsAt,
            updatedAt: new Date(),
          })
        )
      )

      const newSemesters = _upsertedNewSemesters.toSorted(
        (a, b) => new Date(a.endsAt).getTime() - new Date(b.endsAt).getTime()
      )

      const templateMap = new Map<Template['name'], Template>(
        templates.map((template) => [template.name, template])
      )

      // copy template semesters to the next school year
      const latestTemplateSemesters = existingTemplateSemesters.filter(
        (templateSemester) =>
          templateSemester.semesterId === lastSourceSemesterId
      )

      await this.ctx.store.templateSemesters.upsert(
        newSemesters.flatMap((semester) =>
          latestTemplateSemesters.map((templateSemester) =>
            cleanTemplateSemester({
              config: templateSemester.config,
              createdAt: new Date(),
              semesterId: semester.id,
              templateName: templateSemester.templateName,
              updatedAt: new Date(),
            })
          )
        )
      )

      // update student semesters to mark students as leaving
      await this.ctx.store.studentSemesters.upsert(
        existingStudentSemesters.flatMap((studentSemester) => {
          const isLeaving =
            input.studentsWithChanges.find(
              (student) => student.studentId === studentSemester.studentId
            )?.isLeaving === true

          if (!isLeaving) {
            return []
          }

          const nextSemesterConfig = produce(
            studentSemester.config,
            (draft) => {
              draft.isLeaving = now
            }
          )

          return cleanStudentSemester({
            ...studentSemester,
            config: nextSemesterConfig,
            id: createStudentSemesterId({
              semesterId: studentSemester.semesterId,
              studentId: studentSemester.studentId,
            }),
            updatedAt: new Date(),
          })
        })
      )

      const updatedStudentSemesters =
        await this.ctx.store.studentSemesters.getAll({
          semesterIds: sourceSchoolYearSemestersIds,
        })

      const curriculumItemSemestersOfLatestSemester =
        existingCurriculumItemSemesters.filter(
          (curriculumItemSemester) =>
            curriculumItemSemester.semesterId === lastSourceSemesterId &&
            curriculumItemSemester.deletedAt === null
        )

      // copy curriculum item semesters to the next school year
      await this.ctx.store.curriculumItemSemesters.upsert(
        newSemesters.flatMap((semester) =>
          curriculumItemSemestersOfLatestSemester.map(
            (curriculumItemSemester) =>
              ({
                ...curriculumItemSemester,
                createdAt: new Date(),
                deletedAt: null,
                id: createCurriculumItemSemesterId({
                  curriculumItemId: curriculumItemSemester.curriculumItemId,
                  educationTrack: curriculumItemSemester.educationTrack,
                  gradeLevel: curriculumItemSemester.gradeLevel,
                  semesterId: semester.id,
                }),
                semesterId: semester.id,
                updatedAt: new Date(),
              }) satisfies CurriculumItemSemester
          )
        )
      )

      const subjectSemestersOfLatestSemester = existingSubjectSemesters.filter(
        (subjectSemester) =>
          subjectSemester.semesterId === lastSourceSemesterId &&
          curriculumItemSemestersOfLatestSemester.some(
            (curriculumItemSemester) =>
              createCurriculumItemSemesterId(curriculumItemSemester) ===
              createCurriculumItemSemesterId(subjectSemester)
          )
      )

      // copy subject semesters to the next school year
      const newSubjectSemesters = await this.ctx.store.subjectSemesters.upsert(
        newSemesters.flatMap((semester) =>
          subjectSemestersOfLatestSemester.map((subjectSemester) =>
            cleanSubjectSemester({
              ...subjectSemester,
              createdAt: new Date(),
              id: createSubjectSemesterId({
                curriculumItemId: subjectSemester.curriculumItemId,
                educationTrack: subjectSemester.educationTrack,
                gradeLevel: subjectSemester.gradeLevel,
                semesterId: semester.id,
                subjectId: subjectSemester.subjectId,
              }),
              semesterId: semester.id,
              updatedAt: new Date(),
            })
          )
        )
      )

      // create teaching groups for the next school year

      const newTeachingGroupMap = new Map<
        TeachingGroup['id'],
        TeachingGroup['id']
      >()

      if (input.enableCopyTeachingGroups) {
        await this.ctx.store.teachingGroups.upsert(
          existingTeachingGroups.flatMap((teachingGroup) => {
            const subject = existingSubjects.find(
              (s) => s.id === teachingGroup.subjectId
            )

            if (!subject) {
              return []
            }

            const nextGradeLevels = teachingGroup.gradeLevels
              .filter(
                (gradeLevel) =>
                  gradeLevel < maxGradeLevel &&
                  newSubjectSemesters.some(
                    (config) =>
                      config.subjectId === subject.id &&
                      config.gradeLevel === gradeLevel
                  )
              )
              .map((gradeLevel) => (gradeLevel + 1) as GradeLevel)

            if (nextGradeLevels.length === 0) {
              return []
            }

            const id = createNanoId<TeachingGroup['id']>()
            newTeachingGroupMap.set(teachingGroup.id, id)

            return cleanTeachingGroup({
              createdAt: new Date(),
              deletedAt: null,
              gradeLevels: nextGradeLevels,
              id,
              index: teachingGroup.index,
              schoolYearId: targetSchoolYearId,
              subjectId: subject.id,
              updatedAt: new Date(),
            })
          })
        )
      }

      const maxGradeLevel = Math.max(
        ...lastSourceSemester.settings.gradeLevels,
        Math.max(...DEFAULT_SEMESTER_SETTINGS.gradeLevels)
      )

      // create class groups for the next school year
      const nextClassGroups = existingClassGroups.filter(
        (classGroup) => classGroup.gradeLevel < maxGradeLevel
      )

      const newClassGroupMap = new Map<
        ClassGroup['id'], // oldId
        ClassGroup // new class group
      >()

      // create class groups for the next school year
      await this.ctx.store.classGroups.upsert(
        nextClassGroups.map((classGroup) => {
          const semesterConfig = newSemesters.reduce(
            (acc, sem) => {
              acc[sem.id] = mergeDefaults(DEFAULT_CLASS_GROUP_SEMESTER_CONFIG)
              return acc
            },
            {} as ClassGroup['semesterConfig']
          )

          const newClassGroup = cleanClassGroup({
            createdAt: new Date(),
            deletedAt: null,
            gradeLevel: (classGroup.gradeLevel + 1) as GradeLevel,
            id: createNanoId<ClassGroup['id']>(),
            index: classGroup.index,
            schoolYearId: targetSchoolYearId,
            semesterConfig,
            updatedAt: new Date(),
          })

          newClassGroupMap.set(classGroup.id, newClassGroup)

          return newClassGroup
        })
      )

      // create new class groups in min gradeLevel
      await this.ctx.store.classGroups.upsert(
        input.newClassGroups.map((classGroup) => {
          const newClassGroup = cleanClassGroup({
            createdAt: new Date(),
            deletedAt: null,
            gradeLevel:
              first(lastSourceSemester.settings.gradeLevels) ||
              DEFAULT_SEMESTER_SETTINGS.gradeLevels[0],
            id: classGroup.id,
            index: classGroup.index,
            schoolYearId: targetSchoolYearId,
            semesterConfig: newSemesters.reduce(
              (acc, sem) => {
                acc[sem.id] = mergeDefaults(DEFAULT_CLASS_GROUP_SEMESTER_CONFIG)
                return acc
              },
              {} as ClassGroup['semesterConfig']
            ),
            updatedAt: new Date(),
          })

          newClassGroupMap.set(classGroup.id, newClassGroup)
          return newClassGroup
        })
      )

      // copy class group teachers
      if (input.enableCopyClassGroupTeachers) {
        const newClassGroupTeacherMap = new Map<
          ClassGroup['id'],
          Set<Teacher['id']>
        >()

        existingClassGroupTeachers.forEach((classGroupTeacher) => {
          const newClassGroupId = newClassGroupMap.get(
            classGroupTeacher.classGroupId
          )?.id

          if (!newClassGroupId) {
            return
          }

          newClassGroupTeacherMap
            .getOrInsert(newClassGroupId, new Set())
            .add(classGroupTeacher.teacherId)
        })

        await this.ctx.store.classGroupTeachers.upsert(
          newSemesters.flatMap((semester) =>
            Array.from(newClassGroupTeacherMap.entries()).flatMap(
              ([classGroupId, teacherIds]) =>
                Array.from(teacherIds).map((teacherId) => {
                  return cleanClassGroupTeacher({
                    classGroupId,
                    createdAt: new Date(),
                    id: createClassGroupTeacherId({
                      classGroupId,
                      semesterId: semester.id,
                      teacherId,
                    }),
                    semesterId: semester.id,
                    teacherId,
                    updatedAt: new Date(),
                  })
                })
            )
          )
        )
      }

      const omittedStudentIds = updatedStudentSemesters
        .filter((studentSemester) => !!studentSemester.config.isLeaving)
        .map((studentSemester) => studentSemester.studentId)

      const notPromotedStudentIds = updatedStudentSemesters
        .filter(
          (studentSemester) =>
            studentSemester.semesterId === lastSourceSemesterId &&
            studentSemester.config.isPromoted === false
        )
        .map((studentSemester) => studentSemester.studentId)

      const studentSemesterMap = new Map<Student['id'], StudentSemester[]>()
      updatedStudentSemesters.forEach((studentSemester) => {
        studentSemesterMap
          .getOrInsert(studentSemester.studentId, [])
          .push(studentSemester)
      })

      // create next student semesters
      const studentSemestersOfLatestSemester = updatedStudentSemesters.filter(
        (studentSemester) =>
          !omittedStudentIds.includes(studentSemester.studentId) &&
          studentSemester.semesterId === lastSourceSemesterId &&
          studentSemester.config.isLeaving === null
      )

      const studentClassGroupMap = new Map<Student['id'], ClassGroup>()

      await this.ctx.store.studentSemesters.upsert(
        newSemesters.flatMap((semester, semesterIndex) =>
          studentSemestersOfLatestSemester.flatMap((studentSemester) => {
            const currentClassGroupId = studentSemester.classGroupId

            const movedClassGroupId = input.studentsWithChanges.find(
              (student) => student.studentId === studentSemester.studentId
            )?.newClassGroupId

            const newClassGroup = movedClassGroupId
              ? newClassGroupMap.get(movedClassGroupId) || null
              : currentClassGroupId
                ? newClassGroupMap.get(currentClassGroupId) || null
                : null

            // only copy student semester with a propper class group assignment
            if (!newClassGroup) {
              return []
            }

            studentClassGroupMap.set(studentSemester.studentId, newClassGroup)

            // we use data from all semesters to find the final value of each template option,
            // because we don't know which semester has the final value of a template option
            // but then we only copy the final value to the first semester
            // because the persistence settings of the template options will ensure that the value is used in the next semesters as well
            let templateSemesterOptionsOverrideMap = {}
            if (semesterIndex === 0) {
              const studentSemesterTemplateOverrideMap = new Map<
                Template['name'],
                StudentSemsterTemplateOptionOverrides[]
              >()

              const allStudentSemestersOfStudent =
                studentSemesterMap.getOrInsert(studentSemester.studentId, [])

              allStudentSemestersOfStudent.forEach((ss) => {
                Object.entries(
                  ss.config.templateSemesterOptionsOverrideMap
                ).forEach(([templateName, optionOverrides]) => {
                  studentSemesterTemplateOverrideMap
                    .getOrInsert(templateName as Template['name'], [])
                    .push({
                      semesterId: ss.semesterId,
                      studentId: ss.studentId,
                      templateOptionValueOverrides: optionOverrides || {},
                    })
                })
              })

              templateSemesterOptionsOverrideMap =
                createNextYearTemplateOptionValues({
                  semesterMap: sourceSchoolYearSemesterMap,
                  studentSemesterTemplateOverrideMap,
                  templateMap,
                })
            }

            return cleanStudentSemester({
              classGroupId: newClassGroup.id,
              config: mergeDefaults(
                DEFAULT_STUDENT_SEMESTER_CONFIG,
                {
                  educationTrack: studentSemester.config.educationTrack,
                  templateSemesterOptionsOverrideMap,
                  templateStylePresetMap:
                    studentSemester.config.templateStylePresetMap,
                } satisfies Partial<StudentSemesterConfig>
              ),
              createdAt: new Date(),
              id: createStudentSemesterId({
                semesterId: semester.id,
                studentId: studentSemester.studentId,
              }),
              semesterId: semester.id,
              studentId: studentSemester.studentId,
              updatedAt: new Date(),
            })
          })
        )
      )

      // create next student semester assignments
      const relevantSubjectAssignments =
        existingStudentSubjectAssignments.filter((assignment) => {
          if (assignment.semesterId !== lastSourceSemesterId) {
            return false
          }

          if (omittedStudentIds.includes(assignment.studentId)) {
            return false
          }

          if (notPromotedStudentIds.includes(assignment.studentId)) {
            return false
          }

          const studentGradeLevel = studentClassGroupMap.get(
            assignment.studentId
          )?.gradeLevel

          if (studentGradeLevel === undefined) {
            return false
          }

          const subjectHasGradeLevelConfig = newSubjectSemesters.some(
            (config) =>
              config.subjectId === assignment.subjectId &&
              config.gradeLevel === studentGradeLevel
          )

          if (!subjectHasGradeLevelConfig) {
            return false
          }

          return true
        })

      const newStudentSubjectAssignments =
        await this.ctx.store.studentSubjectAssignments.upsert(
          newSemesters.flatMap((semester) =>
            relevantSubjectAssignments.map((assignment) => {
              const newTeachingGroupId = assignment.teachingGroupId
                ? newTeachingGroupMap.get(assignment.teachingGroupId) || null
                : null

              return cleanStudentSubjectAssignment(
                {
                  createdAt: new Date(),
                  curriculumItemId: assignment.curriculumItemId,
                  id: createStudentSubjectAssignmentId({
                    curriculumItemId: assignment.curriculumItemId,
                    semesterId: semester.id,
                    studentId: assignment.studentId,
                  }),
                  semesterId: semester.id,
                  studentId: assignment.studentId,
                  subjectId: assignment.subjectId,
                  teachingGroupId: newTeachingGroupId,
                  updatedAt: new Date(),
                },
                {
                  subjects: existingSubjects,
                }
              )
            })
          )
        )

      const relevantStudentSubjectSemesters =
        existingStudentSubjectSemesters.filter(
          (studentSubjectSemester) =>
            studentSubjectSemester.semesterId === lastSourceSemesterId &&
            !omittedStudentIds.includes(studentSubjectSemester.studentId) &&
            newStudentSubjectAssignments.some(
              (assignment) =>
                assignment.studentId === studentSubjectSemester.studentId &&
                assignment.subjectId === studentSubjectSemester.subjectId
            )
        )

      await this.ctx.store.studentSubjectSemesters.upsert(
        newSemesters.flatMap((semester) =>
          relevantStudentSubjectSemesters.map((studentSubjectSemester) => {
            return cleanStudentSubjectSemester({
              achievementLevel: studentSubjectSemester.achievementLevel,
              createdAt: new Date(),
              grades: STUDENT_SUBJECT_SEMESTER_GRADES_DEFAULTS,
              id: createStudentSubjectSemesterId({
                semesterId: semester.id,
                studentId: studentSubjectSemester.studentId,
                subjectId: studentSubjectSemester.subjectId,
              }),
              semesterId: semester.id,
              studentId: studentSubjectSemester.studentId,
              subjectId: studentSubjectSemester.subjectId,
              updatedAt: new Date(),
            })
          })
        )
      )
    })

    return targetSchoolYearId
  }
}
