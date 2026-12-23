import { createNanoId, SimpleCache, SystemError } from '@repo/utils'
import { IS_DEV } from '#api/constants/dev.js'
import { APP_VERSION } from '#api/constants/msc.js'
import { Cost } from '#api/library/auth/decorators.js'
import { cleanSubject } from '#api/library/cleaner/subject.js'
import { DEFAULT_CALCULATION_CONFIG } from '#api/library/entites/calculation-settings/default-calculation-settings.js'
import type { CurriculumItem } from '#api/library/entites/curriculum-item/curriculum-item.js'
import type { CurriculumItemSemester } from '#api/library/entites/curriculum-item-semester/curriculum-item-semester.js'
import { createCurriculumItemSemesterId } from '#api/library/entites/curriculum-item-semester/curriculum-item-semester-id.js'
import type { SubjectArea } from '#api/library/entites/curriculum-item-semester/subject-area.js'
import { DEFAULT_GRADE_SCALE } from '#api/library/entites/grade-scale/default-grade-labels.js'
import { createGradeLevelRange } from '#api/library/entites/gradelevel/create-gradelevel-range.js'
import {
  DEFAULT_SEMESTER_SETTINGS,
  type SemesterSettings,
} from '#api/library/entites/semester/semester-settings.js'
import type { EducationTrack } from '#api/library/entites/settings/education-tracks.js'
import type { Subject } from '#api/library/entites/subject/subject.js'
import type { SubjectSemester } from '#api/library/entites/subject-semester/subject-semester.js'
import { createSubjectSemesterId } from '#api/library/entites/subject-semester/subject-semester-id.js'
import type { DocumentText } from '#api/library/entites/text-template/document-text.js'
import type { User } from '#api/library/entites/user/user.js'
import { toIsoDateString } from '#api/library/helper/schema.js'
import { guessSchoolYearByDate } from '../school-year/helper.js'
import { Service } from '../service.js'
import { UserService } from '../user/user-service.js'
import type { InitInputSchema } from './dto/input.js'
import type { LicenseOutput } from './dto/output.js'
import {
  assertAtomicWriteDirectory,
  assertWritableDirectory,
} from './helper/write-tests.js'
import { DEFAULT_CURRICULUM } from './inital-data/curriculum.js'

export class SystemService extends Service {
  private healthCheckCache = new SimpleCache({
    staleTimeMs: 1000 * 60, // 1 minute
  })

  @Cost('HIGH')
  public async init(input: InitInputSchema): Promise<void> {
    const oldSettings = await this.ctx.store.settings.get()

    if (oldSettings.isInitialSetupCompleted) {
      throw new SystemError(
        'Initial setup has already been completed.',
        'BAD_REQUEST'
      )
    }

    const userService = new UserService(this.ctx)

    const [adminUser] = await userService.upsert([
      {
        active: true,
        id: createNanoId<User['id']>(),
        name: input.adminUserDisplayName,
        password: input.adminUserPassword,
        roles: ['ADMIN'],
      },
    ])

    const settings: SemesterSettings = {
      ...DEFAULT_SEMESTER_SETTINGS,
      educationTracks: input.educationTracks,
      school_address_state: input.germanState,
      school_displayName: input.schoolName,
    }

    // Create defaults
    // --------------------------------------------------------

    const currentSchoolYear = guessSchoolYearByDate(new Date())

    const semesters = await this.ctx.store.semesters.upsert([
      {
        createdAt: new Date(),
        dateOfReportIssue: null,
        deletedAt: null,
        displayName: 'Halbjahr 1',
        endsAt: toIsoDateString(
          new Date(currentSchoolYear.startsAt.getFullYear(), 1, 28)
        ), // 28.02. of the school year
        gradeLevelConfigByTrack: {},
        id: createNanoId(),
        schoolYearId: currentSchoolYear.id,
        settings,
        startsAt: toIsoDateString(currentSchoolYear.startsAt),
        updatedAt: new Date(),
      },
      {
        createdAt: new Date(),
        dateOfReportIssue: null,
        deletedAt: null,
        displayName: 'Halbjahr 2',
        endsAt: toIsoDateString(currentSchoolYear.endsAt),
        gradeLevelConfigByTrack: {},
        id: createNanoId(),
        schoolYearId: currentSchoolYear.id,
        settings,
        startsAt: toIsoDateString(
          new Date(currentSchoolYear.startsAt.getFullYear(), 2, 1)
        ), // 01.03. of the school year
        updatedAt: new Date(),
      },
    ])

    const [defaultGradeScale] = await this.ctx.store.gradeScales.upsert({
      id: createNanoId(),
      ...DEFAULT_GRADE_SCALE,
      createdAt: new Date(),
      isDeletable: false,
      updatedAt: new Date(),
    })

    const [defaultGradeScaleAbitur] = await this.ctx.store.gradeScales.upsert({
      bestGrade: 15,
      createdAt: new Date(),
      gradeLabels: null,
      id: createNanoId(),
      isDeletable: false,
      updatedAt: new Date(),
      worstGrade: 0,
    })

    const [calculationSetting] =
      await this.ctx.store.calculationSettings.upsert({
        config: DEFAULT_CALCULATION_CONFIG,
        createdAt: new Date(),
        deletedAt: null,
        displayName: 'Standard',
        gradeScaleId: defaultGradeScale.id,
        id: createNanoId(),
        updatedAt: new Date(),
      })

    const [calculationSettingAbitur] =
      await this.ctx.store.calculationSettings.upsert({
        config: DEFAULT_CALCULATION_CONFIG,
        createdAt: new Date(),
        deletedAt: null,
        displayName: 'Abitur',
        gradeScaleId: defaultGradeScaleAbitur.id,
        id: createNanoId(),
        updatedAt: new Date(),
      })

    const curriculumItems: (CurriculumItem & {
      major: boolean
      subjectArea: SubjectArea
      subjects: (typeof DEFAULT_CURRICULUM)[number]['subjects']
    })[] = DEFAULT_CURRICULUM.filter((curriculum) =>
      curriculum.subjects.some((s) =>
        Object.keys(s.availableIn).some((et) =>
          settings.educationTracks.includes(et as EducationTrack)
        )
      )
    ).map((curriculum) => ({
      createdAt: new Date(),
      deletedAt: null,
      description: curriculum.description,
      displayName: curriculum.displayName,
      id: createNanoId(),
      major: curriculum.major ?? false,
      subjectArea: curriculum.subjectArea,
      subjects: curriculum.subjects,
      updatedAt: new Date(),
    }))

    await this.ctx.store.curriculumItems.upsert(curriculumItems)

    const subjects = curriculumItems.flatMap((curriculumItem) => {
      return curriculumItem.subjects
        .filter((subject) =>
          Object.keys(subject.availableIn).some((et) =>
            settings.educationTracks.includes(et as EducationTrack)
          )
        )
        .map((subject) => ({
          curriculumItem,
          subject,
          subjectId: createNanoId<Subject['id']>(),
        }))
    })

    await this.ctx.store.subjects.upsert(
      subjects.map(({ subject, subjectId, curriculumItem }) =>
        cleanSubject({
          createdAt: new Date(),
          curriculumItemId: curriculumItem.id,
          deletedAt: null,
          displayName: subject.displayName,
          id: subjectId,
          updatedAt: new Date(),
        })
      )
    )

    const gradeLevels = createGradeLevelRange(
      settings.minGradeLevel,
      settings.maxGradeLevel
    )

    const curriculumItemSemesters = settings.educationTracks.flatMap(
      (educationTrack) =>
        gradeLevels.flatMap((gradeLevel) =>
          curriculumItems.flatMap((curriculumItem) => {
            const itemSubjects = subjects.filter(
              ({ curriculumItem: ci, subject }) =>
                ci.id === curriculumItem.id &&
                Object.entries(subject.availableIn).some(
                  ([et, gLevels]) =>
                    et === educationTrack &&
                    gLevels.some((gl) => gl === gradeLevel)
                )
            )

            if (itemSubjects.length === 0) {
              return []
            }

            return semesters.flatMap((semester) => ({
              curriculumItemSemester: {
                active: true,
                category: curriculumItem.major ? 'major' : 'minor',
                createdAt: new Date(),
                curriculumItemId: curriculumItem.id,
                deletedAt: null,
                educationTrack,
                gradeLevel,
                groupingMode: 'class',
                id: createCurriculumItemSemesterId({
                  curriculumItemId: curriculumItem.id,
                  educationTrack,
                  gradeLevel,
                  semesterId: semester.id,
                }),
                isMandatory: true,
                reportComment: '' as DocumentText,
                semesterId: semester.id,
                subjectArea: curriculumItem.subjectArea,
                updatedAt: new Date(),
              } satisfies CurriculumItemSemester,
              itemSubjects,
            }))
          })
        )
    )

    await this.ctx.store.curriculumItemSemesters.upsert(
      curriculumItemSemesters.map(
        ({ curriculumItemSemester }) => curriculumItemSemester
      )
    )

    await this.ctx.store.subjectSemesters.upsert(
      curriculumItemSemesters.flatMap(
        ({ curriculumItemSemester, itemSubjects }) =>
          itemSubjects.map(
            ({ subjectId }) =>
              ({
                active: true,
                bilingual: null,
                calculationScope: 'semester',
                calculationSettingsId: calculationSetting.id,
                createdAt: new Date(),
                curriculumItemId: curriculumItemSemester.curriculumItemId,
                educationTrack: curriculumItemSemester.educationTrack,
                examEnabled: false,
                graded: true,
                gradeLevel: curriculumItemSemester.gradeLevel,
                id: createSubjectSemesterId({
                  curriculumItemId: curriculumItemSemester.curriculumItemId,
                  educationTrack: curriculumItemSemester.educationTrack,
                  gradeLevel: curriculumItemSemester.gradeLevel,
                  semesterId: curriculumItemSemester.semesterId,
                  subjectId,
                }),
                reportComment: '' as DocumentText,
                semesterId: curriculumItemSemester.semesterId,
                subjectId,
                updatedAt: new Date(),
              }) satisfies SubjectSemester
          )
      )
    )

    await this.ctx.store.settings.update({ isInitialSetupCompleted: true })
  }

  public async checkHealth(): Promise<boolean> {
    if (IS_DEV) {
      return true
    }

    return this.healthCheckCache.get('healthCheck', async () => {
      try {
        await this.ctx.store.checkDatabaseConnection()

        const { tempDir, appDataDir } = this.ctx.system.paths

        await assertAtomicWriteDirectory(tempDir)
        await assertWritableDirectory(appDataDir)
      } catch (error) {
        this.ctx.logger.error('Health check failed:', error as Error)
        return false
      }

      return true
    })
  }

  public async getVersion(): Promise<string> {
    return APP_VERSION
  }

  public async getLicense(): Promise<LicenseOutput> {
    const license = await this.ctx.license.get()

    const isExpired = license ? license.expiresAt < new Date() : false
    const isInGracePeriod =
      license && !isExpired ? license.gracePeriodEndsAt > new Date() : false

    const showExpirationWarning = isExpired ?? false
    const showGracePeriodWarning = isInGracePeriod ?? false
    const showProBadge = !!license && (!isExpired || isInGracePeriod)

    return {
      grants: {
        features: license?.grants.features ?? [],
      },
      license: license
        ? {
            expiresAt: license.expiresAt.toISOString(),
            gracePeriodEndsAt: license.gracePeriodEndsAt.toISOString(),
          }
        : null,
      ui: {
        showExpirationWarning,
        showGracePeriodWarning,
        showProBadge,
      },
    }
  }
}
