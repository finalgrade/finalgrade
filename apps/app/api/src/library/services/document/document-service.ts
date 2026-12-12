import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { buildTemplateFontCss } from '@repo/template-fonts'
import { asyncFlatMap, SystemError, tryCatch } from '@repo/utils'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { first, truncate } from 'remeda'
import { TEMPLATES_OUTPUT_DIR_NAME } from '#api/data-sources/store/template-files/const.js'
import { SemesterAggregate } from '#api/library/aggregates/semester.js'
import type { Context } from '#api/library/context/index.js'
import type { DocumentDataV1 } from '#api/library/contracts/document-data/v1/document-data-schema.js'
import type { ClassGroup } from '#api/library/entites/class-group/class-group.js'
import { getClassGroupsDocumentData } from '#api/library/entites/document-data/output/create-document-data.js'
import { toDocumentDataVersion } from '#api/library/entites/document-data/output/to-document-data-version.js'
import type { DocumentDataOfAnyVersion } from '#api/library/entites/document-data/output/types.js'
import type { Font } from '#api/library/entites/font/font.js'
import type { SchoolYearId } from '#api/library/entites/semester/school-year-id.js'
import type { Semester } from '#api/library/entites/semester/semester.js'
import type { Student } from '#api/library/entites/student/student.js'
import { getTemplateReleaseBySemester } from '#api/library/entites/templates/helper/get-template-by-date.js'
import type {
  Template,
  TemplateRelease,
} from '#api/library/entites/templates/template.js'
import {
  type DocumentData,
  DocumentDataSchema,
} from '../../entites/document-data/document-data.js'
import { getFonts } from '../font/get-fonts.js'
import { PAGE_STYLES } from './create-page-styles.js'
import type { GetDocumentPDFInput } from './dto/input/get-document-pdf.js'
import type { ClassGroupReportListOutput } from './dto/output/report-output.js'
import { createClassGroupDisplayName } from './helper/classgroup-displayname.js'
import { addOriginToCssUrls } from './helper/css.js'

// make React available globally for template pages to use
Object.assign(globalThis, { React })

export const require = createRequire(import.meta.url)

export type PDFBuffer = Uint8Array<ArrayBufferLike>

const getTemplatesDistDir = (
  pck: Template['package'],
  template: TemplateRelease
) => join(pck.rootDir, TEMPLATES_OUTPUT_DIR_NAME, template.dir)

export class DocumentService {
  public constructor(private ctx: Context) {
    this.ctx = ctx
  }

  private async getClassGroupsDocumentData({
    classGroupId,
    schoolYearId,
    templateName,
    activeSemesterId,
  }: {
    classGroupId: ClassGroup['id']
    schoolYearId: SchoolYearId
    templateName: Template['name']
    activeSemesterId: Semester['id']
  }): Promise<DocumentData[]> {
    const previousSchoolYearId = (schoolYearId - 1) as SchoolYearId

    const semesters = await this.ctx.store.semesters.getAll({
      schoolYearIds: [schoolYearId, previousSchoolYearId],
    })

    if (semesters.length === 0) {
      return []
    }

    const semesterIds = semesters.map((s) => s.id)

    const classGroup = await this.ctx.store.classGroups.getById(classGroupId)

    if (!classGroup) {
      return []
    }

    const students = await this.ctx.store.students.getByClassGroupId({
      groupIds: [classGroupId],
      semesterIds,
    })

    const studentIds = students.map((s) => s.id)

    const [
      curriculumItems,
      subjects,
      subjectSemesters,
      curriculumItemSemesters,
      settings,
      template,
      textTemplates,
      calculationSettings,
      studentSubjectSemesters,
      assessments,
      studentSubjectAssignments,
      studentSemesters,
      courseConfigs,
      teachers,
      classGroupTeachers,
    ] = await Promise.all([
      this.ctx.store.curriculumItems.getAll(),
      this.ctx.store.subjects.getAll(),
      this.ctx.store.subjectSemesters.getAll({ semesterIds }),
      this.ctx.store.curriculumItemSemesters.getAll({ semesterIds }),
      this.ctx.store.settings.get(),
      this.ctx.store.templates.getByName(templateName),
      this.ctx.store.textTemplates.getAll(),
      this.ctx.store.calculationSettings.getAll(),
      this.ctx.store.studentSubjectSemesters.getAll({
        semesterIds,
        studentIds,
      }),
      this.ctx.store.assessments.getByStudentId({
        semesterIds,
        studentIds,
      }),
      this.ctx.store.studentSubjectAssignments.getAll({
        semesterIds,
        studentIds,
      }),
      this.ctx.store.studentSemesters.getAll({
        semesterIds,
        studentIds,
      }),
      this.ctx.store.courseConfigs.getAll({
        schoolYearIds: [schoolYearId],
      }),
      this.ctx.store.teachers.getAll(),
      this.ctx.store.classGroupTeachers.getAll({
        classGroupIds: [classGroupId],
        semesterIds,
      }),
    ])

    if (!template) {
      throw new SystemError('Template not found', 'NOT_FOUND')
    }

    const grades = await this.ctx.store.grades.getAll({
      assessmentIds: assessments.map((a) => a.id),
      studentIds,
    })

    const templateRelease = getTemplateReleaseBySemester({
      schoolYearId,
      semesterIndex: semesters.findIndex((s) => s.id === activeSemesterId),
      templateReleases: template.releases,
    })

    if (!templateRelease) {
      throw new SystemError(
        `No template release found for semester ${semesters.findIndex(
          (s) => s.id === activeSemesterId
        )} of school year ${schoolYearId}`,
        'NOT_FOUND'
      )
    }

    const rawDocumentData = getClassGroupsDocumentData({
      activeSemesterId,
      assessments,
      calculationSettings,
      classGroup,
      classGroupTeachers,
      courseConfigs,
      curriculumItemSemesters,
      curriculumItems,
      grades,
      semesters,
      settings,
      studentSemesters,
      studentSubjectAssignments,
      studentSubjectSemesters,
      students,
      subjectSemesters,
      subjects,
      teachers,
      template: {
        config: template.config,
        name: template.name,
        release: templateRelease,
      },
      textTemplates,
    })

    return DocumentDataSchema.array().parse(rawDocumentData)
  }

  public async getDocumentPDFsOfStudents({
    templateName,
    semesterId,
    studentIds,
  }: GetDocumentPDFInput): Promise<PDFBuffer> {
    const collectionDataTimeStart = performance.now()

    const template = await this.ctx.store.templates.getByName(templateName)

    if (!template) {
      throw new SystemError('Template not found', 'NOT_FOUND')
    }

    const [semester] = await SemesterAggregate.getBySemesterIds(
      this.ctx.store,
      [semesterId]
    )

    if (!semester) {
      throw new SystemError('Semester not found', 'NOT_FOUND')
    }

    const templateRelease = getTemplateReleaseBySemester({
      schoolYearId: semester.raw.schoolYearId,
      semesterIndex: semester.index,
      templateReleases: template.releases,
    })

    if (!templateRelease) {
      throw new SystemError(
        `No template release found for semester ${semester.index} of school year ${semester.raw.schoolYearId}`,
        'NOT_FOUND'
      )
    }

    const studentSemesterMemberships =
      await this.ctx.store.studentSemesters.getAll({
        semesterIds: [semesterId],
        studentIds,
      })

    const classGroupIdToStudentIds = new Map<
      ClassGroup['id'],
      Student['id'][]
    >()

    studentSemesterMemberships.forEach((membership) => {
      if (!membership.classGroupId) {
        return
      }
      classGroupIdToStudentIds
        .getOrInsert(membership.classGroupId, [])
        .push(membership.studentId)
    })

    const subjects = await this.ctx.store.subjects.getAll()

    const classGroupDocumentData = (
      await Promise.all(
        Array.from(classGroupIdToStudentIds.entries()).map(
          async ([classGroupId, studentIdsInGroup]) => {
            const studentDocumentData = await this.getClassGroupsDocumentData({
              activeSemesterId: semester.id,
              classGroupId,
              schoolYearId: semester.raw.schoolYearId,
              templateName,
            })
            return studentDocumentData.filter((d) =>
              studentIdsInGroup.includes(d.student.id)
            )
          }
        )
      )
    ).flat()

    if (classGroupDocumentData.length === 0) {
      throw new SystemError(
        'No students found for the provided student IDs',
        'NOT_FOUND'
      )
    }

    const cssFile = join(
      template.package.rootDir,
      TEMPLATES_OUTPUT_DIR_NAME,
      template.package.files.style
    )

    const cssContent = await tryCatch(() =>
      readFile(cssFile, {
        encoding: 'utf-8',
      })
    )

    if (cssContent.error) {
      this.ctx.logger.warn(`error reading css file at ${cssFile}`)
    }

    const collectionDataTimeEnd = performance.now()

    const uploads = await this.ctx.store.uploads.getAll()

    const renderingTimeStart = performance.now()

    const studentDocumentDataMap = classGroupDocumentData.reduce(
      (acc, studentDocumentData) => {
        const studentDocumentDataVersion = toDocumentDataVersion(
          studentDocumentData,
          {
            origin: `http://localhost:${this.ctx.system.port}`,
            subjects,
            uploads,
            version: templateRelease.documentDataVersion,
          }
        )

        acc.set(studentDocumentData.student.id, studentDocumentDataVersion)

        return acc
      },
      new Map<Student['id'], DocumentDataOfAnyVersion>()
    )

    const htmlPages = await asyncFlatMap(
      classGroupDocumentData,
      async (studentDocumentData) => {
        const templateDistDir = getTemplatesDistDir(
          template.package,
          templateRelease
        )

        const studentDocumentDataVersion = studentDocumentDataMap.get(
          studentDocumentData.student.id
        )

        return Promise.all(
          templateRelease.files.pages.map(async (templatePage) => {
            try {
              const pageFile = join(templateDistDir, templatePage)

              const fileUrl = `${pathToFileURL(pageFile).href}?v=${template.updatedAt.getTime()}`

              const PageComponent = (await import(fileUrl))
                .default as React.ComponentType<DocumentDataV1>

              const element = React.createElement(
                PageComponent,
                studentDocumentDataVersion
              )

              return renderToStaticMarkup(element)
            } catch (error) {
              throw new Error(
                error instanceof Error
                  ? truncate(error.message, 100)
                  : String(error)
              )
            }
          })
        )
      }
    )

    const renderingTimeEnd = performance.now()

    // Create html with CSS and page break styles

    const fontSlots = [...studentDocumentDataMap.values()].reduce(
      (acc, studentDocumentDataVersion) => {
        studentDocumentDataVersion.activeSemester?.fontSlots.forEach(
          ({ fontId, fontVarNames }) => {
            const slotSet = acc.getOrInsert(fontId, new Set<string>())
            fontVarNames.forEach((fontVarName) => {
              slotSet.add(fontVarName)
            })
          }
        )

        return acc
      },
      new Map<Font['id'], Set<string>>()
    )

    const fonts = getFonts(uploads)

    const fontCss = buildTemplateFontCss(
      fonts,
      [...fontSlots.entries()].flatMap(([fontId, slots]) => {
        return {
          fontId,
          fontVarNames: [...slots],
        }
      })
    )

    const preparedFontCss = addOriginToCssUrls(
      fontCss,
      `http://localhost:${this.ctx.system.port}`
    )

    const finalHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8"/>
        <meta
          http-equiv="Content-Security-Policy"
          content="
            default-src 'none';
            script-src 'self';
            style-src 'self' 'unsafe-inline';
            img-src 'self' data:;
            font-src 'self';
            connect-src 'none';
          "
        />
        <style>
          ${cssContent.value || ''}
          ${preparedFontCss}
          ${PAGE_STYLES}
        </style>
      </head>
      <body>
        ${htmlPages.join('\n')}
      </body>
    </html>
    `

    // Create PDF with Puppeteer
    const pdfGenerationTimeStart = performance.now()

    const { launch } = await import('puppeteer')
    using browser = await launch({
      args: ['--no-first-run', '--no-default-browser-check'],
      headless: true,
    })

    const page = await browser.newPage()
    await page.setJavaScriptEnabled(false)
    await page.setContent(finalHtml, { waitUntil: 'domcontentloaded' })
    await page.waitForNetworkIdle({ idleTime: 500 })

    const pdfBuffer = await page.pdf({
      preferCSSPageSize: true,
      printBackground: true,
      timeout: 2 * 60 * 1000, // 2 minutes
    })

    const pdfGenerationTimeEnd = performance.now()

    const collectionDataTime = Math.round(
      collectionDataTimeEnd - collectionDataTimeStart
    )
    const renderingTime = Math.round(renderingTimeEnd - renderingTimeStart)
    const pdfGenerationTime = Math.round(
      pdfGenerationTimeEnd - pdfGenerationTimeStart
    )
    const totalTime = Math.round(pdfGenerationTimeEnd - collectionDataTimeStart)

    this.ctx.logger.info(`Collection data time: ${collectionDataTime} ms`)
    this.ctx.logger.info(`Rendering time: ${renderingTime} ms`)
    this.ctx.logger.info(`PDF generation time: ${pdfGenerationTime} ms`)
    this.ctx.logger.info(`Total time: ${totalTime} ms`)

    return pdfBuffer
  }

  public async getClassGroupList(
    schoolYearId: SchoolYearId
  ): Promise<ClassGroupReportListOutput[]> {
    const classGroups = await this.ctx.store.classGroups.getAll()

    const [semester] = await SemesterAggregate.getBySchoolYearId(
      this.ctx.store,
      schoolYearId
    )

    const activeSemester = semester

    if (!activeSemester) {
      return []
    }

    const semesterMemberships = await this.ctx.store.studentSemesters.getAll({
      semesterIds: [activeSemester.id],
    })

    return classGroups.map((classGroup) => {
      const groupMemberships = semesterMemberships.flatMap((membership) => {
        if (membership.semesterId !== activeSemester.id) {
          return []
        }

        if (membership.classGroupId !== classGroup.id) {
          return []
        }

        return membership
      })

      return {
        currentSemesterId: activeSemester?.id || ('' as Semester['id']),
        displayName: createClassGroupDisplayName({
          gradeLevel: classGroup.gradeLevel,
          index: classGroup.index,
        }),
        firstStudentId:
          first(groupMemberships)?.studentId || ('' as Student['id']),
        gradeLevel: classGroup.gradeLevel,
        id: classGroup.id,
        index: classGroup.index,
        studentsCount: groupMemberships.length,
      }
    })
  }
}
