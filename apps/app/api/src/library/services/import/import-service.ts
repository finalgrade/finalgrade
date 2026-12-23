import { mergeDefaults, SystemError } from '@repo/utils'
import { unique } from 'remeda'
import {
  type CurriculumItemAggregate,
  getCurriculumItemAggregates,
} from '#api/library/aggregates/curriculum-items.js'
import { cleanClassGroup } from '#api/library/cleaner/class-group.js'
import { cleanClassGroupTeacher } from '#api/library/cleaner/class-group-teacher.js'
import { cleanStudent } from '#api/library/cleaner/student.js'
import { cleanStudentSemester } from '#api/library/cleaner/student-semesters.js'
import { cleanStudentSubjectAssignment } from '#api/library/cleaner/subject-student.js'
import { cleanTeacher } from '#api/library/cleaner/teacher.js'
import { cleanTeacherSubjectAssignment } from '#api/library/cleaner/teacher-subject-assignment.js'
import { cleanTeachingGroup } from '#api/library/cleaner/teaching-group.js'
import type { Context } from '#api/library/context/index.js'
import { createClassGroupTeacherId } from '#api/library/entites/class-group-teacher/class-group-teacher.js'
import type { GradeLevel } from '#api/library/entites/gradelevel/gradelevel.js'
import { getSemesterOfGradeLevel } from '#api/library/entites/semester/helper/get-by-gradelevel.js'
import type { SchoolYearId } from '#api/library/entites/semester/school-year-id.js'
import { createStudentSemesterId } from '#api/library/entites/student-semester/student-semester.js'
import {
  DEFAULT_STUDENT_SEMESTER_CONFIG,
  type StudentSemesterConfig,
} from '#api/library/entites/student-semester/student-semester-config.js'
import { createStudentSubjectAssignmentId } from '#api/library/entites/student-subject-assignment/subject-assignment.js'
import type { Subject } from '#api/library/entites/subject/subject.js'
import { getCurrentSemester } from '../semesters/helper.js'
import { createTeachingGroupDisplayName } from '../teaching-groups/helper.js'
import type { ImportDataInput, ParseImporterFileInput } from './dto/input.js'
import type {
  ImporterExistingDataOutput,
  ImporterParsingOutput,
  SubjectItemId,
} from './dto/output.js'
import { parseXmlBufferAsUtf8 } from './importer/helper/parse-xml-buffer.js'
import { parseIndiwareData } from './importer/import-indiware/index.js'
import type { ImportSchoolYear } from './importer/types.js'

export class ImportService {
  public constructor(private ctx: Context) {
    this.ctx = ctx
  }

  public async getImporterBaseData(
    schoolYearId: SchoolYearId
  ): Promise<ImporterExistingDataOutput> {
    const semesters = await this.ctx.store.semesters.getAll({
      schoolYearIds: [schoolYearId],
    })

    if (semesters.length === 0) {
      throw new SystemError(
        'No semesters found for the provided school year',
        'NOT_FOUND'
      )
    }

    const currentSemester = getCurrentSemester(semesters, new Date())

    if (!currentSemester) {
      throw new SystemError(
        'No current semester found for the provided school year',
        'NOT_FOUND'
      )
    }

    const settings = currentSemester.settings

    const semesterIds = semesters.map((s) => s.id)

    const [
      students,
      subjects,
      teachers,
      teacherSubjectAssignments,
      classGroups,
      teachingGroups,
      studentSemesters,
      studentSubjectAssignments,
    ] = await Promise.all([
      this.ctx.store.students.getAll(),
      this.ctx.store.subjects.getAll(),
      this.ctx.store.teachers.getAll(),
      this.ctx.store.teacherSubjectAssignments.getAll(),
      this.ctx.store.classGroups.getAll(),
      this.ctx.store.teachingGroups.getAll(),
      this.ctx.store.studentSemesters.getAll({ semesterIds }),
      this.ctx.store.studentSubjectAssignments.getAll({
        semesterIds,
      }),
    ])

    if (semesters.length === 0) {
      throw new SystemError(
        'No semesters found for the provided IDs',
        'NOT_FOUND'
      )
    }

    const subjectMap = new Map<string, Subject>()
    subjects.forEach((subject) => {
      subjectMap.set(subject.id, subject)
    })

    const curriculumItems = await getCurriculumItemAggregates(
      this.ctx.store,
      semesterIds
    )

    return {
      classGroups: classGroups.map((classGroup) => {
        return {
          gradeLevel: classGroup.gradeLevel,
          id: classGroup.id,
          index: classGroup.index,
          schoolYearId: classGroup.schoolYearId,
        }
      }),
      maxGradeLevel: settings.maxGradeLevel,
      minGradeLevel: settings.minGradeLevel,
      schoolYearId,
      semesters: semesters.map((semester) => ({
        id: semester.id,
      })),
      studentSemesters: studentSemesters.flatMap((studentSemester) => {
        return {
          classGroupId: studentSemester.classGroupId,
          educationTrack: studentSemester.config.educationTrack,
          id: studentSemester.id,
          semesterId: studentSemester.semesterId,
          studentId: studentSemester.studentId,
        }
      }),
      studentSubjectSemesters: studentSubjectAssignments.map((ssa) => {
        return {
          semesterId: ssa.semesterId,
          studentId: ssa.studentId,
          subjectId: ssa.subjectId,
          teachingGroupId: ssa.teachingGroupId,
        } satisfies ImporterExistingDataOutput['studentSubjectSemesters'][number]
      }),
      students: students.map((student) => {
        return {
          birthDate: student.birthDate,
          firstName: student.firstName,
          id: student.id,
          lastName: student.lastName,
        } satisfies ImporterExistingDataOutput['students'][number]
      }),
      subjectItems: curriculumItems.flatMap((ci) => {
        const itemSubjectMap = new Map(ci.subjects.map((s) => [s.id, s]))

        return ci.semesters.flatMap(({ curriculumItemSemesters, semester }) => {
          // the importer does not know about education tracks: use the first curriculum item semester found per grade level
          const itemSemestersByGradeLevel = new Map<
            GradeLevel,
            (typeof curriculumItemSemesters)[number][]
          >()

          curriculumItemSemesters.forEach((cis) => {
            itemSemestersByGradeLevel.getOrInsert(cis.gradeLevel, []).push(cis)
          })

          return [...itemSemestersByGradeLevel.entries()]
            .sort(([a], [b]) => a - b)
            .flatMap(([gradeLevel, itemSemesters]) => {
              const [curriculumItemSemester] = itemSemesters

              const semesterOfGradeLevel = getSemesterOfGradeLevel({
                educationTrack: curriculumItemSemester.educationTrack,
                gradeLevel,
                semester,
              })

              return unique(
                itemSemesters.flatMap((cis) =>
                  cis.subjectSemesters
                    .filter((ss) => ss.active)
                    .map((ss) => ss.subjectId)
                )
              ).flatMap((subjectId) => {
                const subject = itemSubjectMap.get(subjectId)

                if (!subject) {
                  return []
                }

                const displayName = `${subject.displayName} (Stufe ${gradeLevel.toString().padStart(2, '0')})`

                const id =
                  `${ci.id}-${subject.id}-${gradeLevel}` as SubjectItemId

                return {
                  curriculumItem: {
                    displayName: ci.displayName,
                    id: ci.id,
                  },
                  displayName,
                  id,
                  subject: {
                    displayName: subject.displayName,
                    id: subject.id,
                  },
                  subjectConfig: {
                    gradeLevel,
                    groupingMode: curriculumItemSemester.groupingMode,
                    semesterDisplayName: semesterOfGradeLevel.displayName,
                  },
                } satisfies ImporterExistingDataOutput['subjectItems'][number]
              })
            })
        })
      }),
      subjects: subjects.map((subject) => {
        return {
          displayName: subject.displayName,
          id: subject.id,
        }
      }),
      teacherSubjectAssignments: teacherSubjectAssignments.map(
        (subjectTeacher) => {
          return {
            classGroupId: subjectTeacher.classGroupId,
            id: subjectTeacher.id,
            semesterId: subjectTeacher.semesterId,
            subjectId: subjectTeacher.subjectId,
            teacherId: subjectTeacher.teacherId,
            teachingGroupId: subjectTeacher.teachingGroupId,
          }
        }
      ),
      teachers: teachers.map((teacher) => {
        return {
          alias: teacher.alias,
          firstName: teacher.firstName,
          id: teacher.id,
          lastName: teacher.lastName,
        }
      }),
      teachingGroups: teachingGroups.map((tg) => {
        const subject = subjectMap.get(tg.subjectId)

        const teachingGroupDisplayName = createTeachingGroupDisplayName({
          gradeLevels: tg.gradeLevels,
          subjectDisplayName: subject?.displayName || '???',
          teachingGroupIndex: tg.index,
        })

        return {
          displayName: teachingGroupDisplayName,
          gradeLevels: tg.gradeLevels,
          id: tg.id,
          index: tg.index,
          subjectId: tg.subjectId,
        }
      }),
    }
  }

  public async parseImporterFile({
    type,
    schoolYearId,
    file: data,
  }: ParseImporterFileInput): Promise<ImporterParsingOutput> {
    const semesters = (
      await this.ctx.store.semesters.getAll({
        schoolYearIds: [schoolYearId],
      })
    ).map(
      (s) =>
        ({
          endsAt: s.endsAt,
          id: s.id,
          startsAt: s.startsAt,
        }) as ImportSchoolYear['semesters'][number]
    )

    const buffer = await new Response(data).arrayBuffer()

    if (type === 'indiware') {
      const xmlContent = await parseXmlBufferAsUtf8(Buffer.from(buffer))

      return parseIndiwareData(xmlContent, {
        id: schoolYearId,
        semesters,
      })
    }

    throw new SystemError('Unsupported import type', 'BAD_REQUEST')
  }

  public async performImport(input: ImportDataInput): Promise<void> {
    const semesters = await this.ctx.store.semesters.getAll({
      schoolYearIds: [input.schoolYearId],
    })

    const semesterIds = semesters.map((s) => s.id)

    if (semesters.length === 0) {
      throw new SystemError(
        'No semesters found for the provided school year',
        'NOT_FOUND'
      )
    }

    const [
      existingSubjects,
      existingStudents,
      existingStudentSemesters,
      existingTeachers,
      existingClassGroups,
      existingTeachingGroups,
    ] = await Promise.all([
      this.ctx.store.subjects.getAll(),
      this.ctx.store.students.getAll(),
      this.ctx.store.studentSemesters.getAll({
        semesterIds,
      }),
      this.ctx.store.teachers.getAll(),
      this.ctx.store.classGroups.getAll(),
      this.ctx.store.teachingGroups.getAll(),
    ])

    const curriculumItems = await getCurriculumItemAggregates(
      this.ctx.store,
      semesterIds
    )

    const curriculumItemBySubjectIdMap = new Map<
      string,
      CurriculumItemAggregate
    >()
    curriculumItems.forEach((ci) => {
      ci.subjects.forEach((subject) => {
        curriculumItemBySubjectIdMap.set(subject.id, ci)
      })
    })

    const now = new Date()

    await this.ctx.store.transactions.start(async () => {
      // Create or update teachers
      await this.ctx.store.teachers.upsert(
        input.teachers.map((teacherInput) => {
          const existingTeacher = existingTeachers.find(
            (t) => t.id === teacherInput.id
          )

          return cleanTeacher({
            academicTitle: teacherInput.academicTitle,
            alias: [...(existingTeacher?.alias || []), ...teacherInput.alias],
            createdAt: existingTeacher?.createdAt ?? now,
            deletedAt: null,
            firstName: teacherInput.firstName,
            id: teacherInput.id,
            lastName: teacherInput.lastName,
            salutation: teacherInput.salutation,
            subjectIds: [
              ...(existingTeacher?.subjectIds || []),
              ...teacherInput.subjectIds,
            ],
            updatedAt: now,
            userId: existingTeacher?.userId ?? null,
          })
        })
      )

      // Create class groups
      await this.ctx.store.classGroups.upsert(
        input.classGroups.map((classGroupInput) => {
          const existingClassGroup = existingClassGroups.find(
            (cg) => cg.id === classGroupInput.id
          )

          return cleanClassGroup({
            createdAt: existingClassGroup?.createdAt ?? now,
            deletedAt: existingClassGroup?.deletedAt ?? null,
            gradeLevel: classGroupInput.gradeLevel,
            id: classGroupInput.id,
            index: classGroupInput.index,
            schoolYearId: input.schoolYearId,
            semesterConfig: mergeDefaults(
              {},
              existingClassGroup?.semesterConfig || {}
            ),
            updatedAt: now,
          })
        })
      )

      // Set class group teachers via semester memberships
      const teacherMemberships = input.teacherClassGroupAssignments.map(
        (classGroupInput) => {
          return cleanClassGroupTeacher({
            classGroupId: classGroupInput.classGroupId,
            createdAt: now,
            id: createClassGroupTeacherId({
              classGroupId: classGroupInput.classGroupId,
              semesterId: classGroupInput.semesterId,
              teacherId: classGroupInput.teacherId,
            }),
            semesterId: classGroupInput.semesterId,
            teacherId: classGroupInput.teacherId,
            updatedAt: now,
          })
        }
      )

      await this.ctx.store.classGroupTeachers.upsert(teacherMemberships)

      // Create or update students
      await this.ctx.store.students.upsert(
        input.students.map((studentInput) => {
          const existingStudent = existingStudents.find(
            (s) => s.id === studentInput.id
          )

          return cleanStudent({
            active: true,
            birthCountry: studentInput.birthCountry || 'DE',
            birthDate: studentInput.birthDate,
            birthPlace: studentInput.birthPlace,
            createdAt: existingStudent?.createdAt ?? now,
            deletedAt: null,
            firstName: studentInput.firstName,
            id: studentInput.id,
            lastName: studentInput.lastName,
            nationality: studentInput.nationality || 'DE',
            updatedAt: now,
            userId: existingStudent?.userId ?? null,
          })
        })
      )

      // Create or update student semester memberships
      await this.ctx.store.studentSemesters.upsert(
        input.studentSemesters.map((studentSemesterInput) => {
          if (!semesterIds.includes(studentSemesterInput.semesterId)) {
            throw new SystemError(
              'Student semester does not belong to the selected school year',
              'BAD_REQUEST'
            )
          }
          const existingMembership = existingStudentSemesters.find(
            (ssm) =>
              ssm.studentId === studentSemesterInput.studentId &&
              ssm.semesterId === studentSemesterInput.semesterId
          )

          return cleanStudentSemester({
            classGroupId: studentSemesterInput.classGroupId,
            config: mergeDefaults(
              DEFAULT_STUDENT_SEMESTER_CONFIG,
              existingMembership?.config,
              {
                educationTrack: studentSemesterInput.educationTrack,
              } satisfies Partial<StudentSemesterConfig>
            ),
            createdAt: existingMembership?.createdAt ?? now,
            id: createStudentSemesterId({
              semesterId: studentSemesterInput.semesterId,
              studentId: studentSemesterInput.studentId,
            }),
            semesterId: studentSemesterInput.semesterId,
            studentId: studentSemesterInput.studentId,
            updatedAt: now,
          })
        })
      )

      // create teaching groups
      await this.ctx.store.teachingGroups.upsert(
        input.teachingGroups.map((tg) => {
          const existingTeachingGroup = existingTeachingGroups.find(
            (t) => t.id === tg.id
          )

          return cleanTeachingGroup({
            createdAt: existingTeachingGroup?.createdAt ?? now,
            deletedAt: null,
            gradeLevels: tg.gradeLevels,
            id: tg.id,
            index: tg.index,
            schoolYearId: input.schoolYearId,
            subjectId: tg.subjectId,
            updatedAt: now,
          })
        })
      )

      // set teachers to groups
      await this.ctx.store.teacherSubjectAssignments.upsert(
        input.teacherSubjectAssignments.flatMap((st) =>
          cleanTeacherSubjectAssignment({
            classGroupId: st.classGroupId,
            createdAt: now,
            id: st.id,
            semesterId: st.semesterId,
            subjectId: st.subjectId,
            teacherId: st.teacherId,
            teachingGroupId: st.teachingGroupId,
            updatedAt: now,
          })
        )
      )

      // add students to teaching group
      await this.ctx.store.studentSubjectAssignments.upsert(
        input.studentSubjectSemesters.flatMap((studentSubjectAssignment) => {
          const curriculumItem = curriculumItemBySubjectIdMap.get(
            studentSubjectAssignment.subjectId
          )

          if (!curriculumItem) {
            throw new SystemError(
              `No curriculum item found for subject ${studentSubjectAssignment.subjectId}`,
              'BAD_REQUEST'
            )
          }

          return cleanStudentSubjectAssignment(
            {
              createdAt: now,
              curriculumItemId: curriculumItem.id,
              id: createStudentSubjectAssignmentId({
                curriculumItemId: curriculumItem.id,
                semesterId: studentSubjectAssignment.semesterId,
                studentId: studentSubjectAssignment.studentId,
              }),
              semesterId: studentSubjectAssignment.semesterId,
              studentId: studentSubjectAssignment.studentId,
              subjectId: studentSubjectAssignment.subjectId,
              teachingGroupId: studentSubjectAssignment.teachingGroupId,
              updatedAt: now,
            },
            {
              subjects: existingSubjects,
            }
          )
        })
      )
    })
  }
}
