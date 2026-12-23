import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { faker } from '@faker-js/faker'
import type { Assessment } from '@repo/api/library/entites/assessment/assessment.js'
import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { CurriculumItem } from '@repo/api/library/entites/curriculum-item/curriculum-item.js'
import type { SubjectArea } from '@repo/api/library/entites/curriculum-item-semester/subject-area.js'
import type { DocumentData } from '@repo/api/library/entites/document-data/document-data.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import type { AchievementLevel } from '@repo/api/library/entites/student-subject-semester/student-subject-semester.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { Template } from '@repo/api/library/entites/templates/template.js'
import type { DocumentText } from '@repo/api/library/entites/text-template/document-text.js'
import { STUDIO_ROOT_DIR } from '@repo/repo-utils/paths.js'
import { createNanoId } from '@repo/utils'

const createBaseExampleDocumentData = (): DocumentData => {
  const schoolYearId = new Date().getFullYear() as SchoolYearId
  const semester1Id = createNanoId<Semester['id']>()
  const semester2Id = createNanoId<Semester['id']>()
  const classGroupId = createNanoId<ClassGroup['id']>()

  const createAssessments = (
    subject: string,
    grades: string[],
    categoryDisplayName: string
  ): NonNullable<
    DocumentData['semesters'][0]['curriculumItems'][0]['subject']
  >['assessments'] =>
    grades.map((grade, index) => ({
      categoryDisplayName,
      displayName:
        categoryDisplayName === 'Klassenarbeiten'
          ? `${subject} KA ${index + 1}`
          : `${subject} Leistung ${index + 1}`,
      grade: {
        suffix: null,
        type: 'REGULAR',
        value: grade,
      },
      id: createNanoId<Assessment['id']>(),
    }))

  const createCurriculumSubject = (
    displayName: string,
    reportGrade: string,
    grades: string[],
    subjectArea: SubjectArea,
    isMajorSubject = false
  ): DocumentData['semesters'][0]['curriculumItems'][0] => ({
    category: isMajorSubject ? 'major' : 'minor',
    description: '',
    displayName: '',
    id: createNanoId<CurriculumItem['id']>(),
    isMandatory: true,
    subject: {
      achievementLevel: isMajorSubject
        ? faker.helpers.arrayElement([
            'basic',
            'extended',
          ] as AchievementLevel[])
        : null,
      assessments: createAssessments(
        displayName,
        grades,
        isMajorSubject ? 'Klassenarbeiten' : 'sonstige Noten'
      ),
      description: '',
      displayName,
      enabledAchievementLevel: isMajorSubject,
      id: createNanoId<Subject['id']>(),
      isCancelled: false,
      isEpochal: false,
      isEpochalActive: false,
      reportGrade: {
        type: 'REGULAR',
        value: reportGrade,
      },
    },
    subjectArea,
  })

  const semester1Subjects = [
    createCurriculumSubject(
      'Deutsch',
      '1',
      ['1', '2', '3', '4', '5'],
      'LANGUAGE_ART',
      true
    ),
    createCurriculumSubject(
      'Mathematik',
      '2',
      ['1', '2', '3', '4'],
      'STEM',
      true
    ),
    createCurriculumSubject(
      'Englisch',
      '3',
      ['1', '2', '3', '4', '5'],
      'LANGUAGE_ART',
      true
    ),

    createCurriculumSubject(
      'Französisch',
      '4',
      ['1', '2', '3', '4'],
      'LANGUAGE_ART'
    ),
    createCurriculumSubject('Biologie', '6', ['1', '2', '3'], 'STEM'),
    createCurriculumSubject('Chemie', '5', ['1', '2', '3', '4'], 'STEM'),
    createCurriculumSubject('Physik', '3', ['1', '2', '3', '4', '5'], 'STEM'),

    createCurriculumSubject('Geschichte', '3', ['1', '2', '3'], 'SOCIAL'),
    createCurriculumSubject('Geografie', '3', ['1', '2', '3', '4'], 'SOCIAL'),

    createCurriculumSubject('Musik', '2', ['1', '2', '2', '3'], 'LANGUAGE_ART'),
    createCurriculumSubject(
      'Kunst und Gestaltung',
      '1',
      ['1', '2', '2'],
      'LANGUAGE_ART'
    ),
    createCurriculumSubject(
      'Informatik und Medienbildung',
      '1',
      ['1', '3', '2'],
      'STEM'
    ),

    createCurriculumSubject('Sport', '1', ['1', '1', '2', '3'], 'NONE'),

    createCurriculumSubject(
      'Philosophieren mit Kindern',
      '6',
      ['1', '2', '2', '3'],
      'SOCIAL'
    ),
  ]

  const semester2Subjects = [
    createCurriculumSubject(
      'Deutsch',
      '4',
      ['2', '3', '4', '5', '6'],
      'LANGUAGE_ART',
      true
    ),
    createCurriculumSubject(
      'Mathematik',
      '4',
      ['2', '3', '4', '5'],
      'STEM',
      true
    ),
    createCurriculumSubject(
      'Englisch',
      '4',
      ['2', '3', '4', '5', '6'],
      'LANGUAGE_ART',
      true
    ),

    createCurriculumSubject(
      'Französisch',
      '4',
      ['2', '3', '4', '5'],
      'LANGUAGE_ART'
    ),
    createCurriculumSubject('Biologie', '4', ['2', '3', '4'], 'STEM'),
    createCurriculumSubject('Chemie', '4', ['2', '3', '4', '5'], 'STEM'),
    createCurriculumSubject('Physik', '4', ['2', '3', '4', '5', '6'], 'STEM'),

    createCurriculumSubject('Geschichte', '4', ['2', '3', '4'], 'SOCIAL'),
    createCurriculumSubject('Geografie', '4', ['2', '3', '4', '5'], 'SOCIAL'),

    createCurriculumSubject('Musik', '3', ['2', '3', '3', '4'], 'LANGUAGE_ART'),
    createCurriculumSubject(
      'Informatik und Medienbildung',
      '3',
      ['2', '3', '3'],
      'STEM'
    ),

    createCurriculumSubject('Sport', '3', ['2', '2', '3', '4'], 'NONE'),

    createCurriculumSubject(
      'Philosophieren mit Kindern',
      '3',
      ['2', '3', '3', '4'],
      'SOCIAL'
    ),
  ]

  const text = (str: string): DocumentText => str as DocumentText

  const school: DocumentData['semesters'][0]['school'] = {
    abiturExamCommitteeChair: 'Dr. Martina Hoffmann',
    address: {
      city: 'Admannshagen-Bargeshagen',
      country: 'Deutschland',
      postalCode: '18211',
      state: 'MV',
      street: 'An der Schulstraße 123a',
    },
    displayName: 'Evangelische Gesamtschule "Johann Heinrich von Thünen"',
    educationTracks: ['PRIMARY'],
    principale: {
      displayName: 'Dr. Martina Hoffmann',
      salutation: 'ms',
    },
  }

  return {
    activeSemesterId: semester2Id,
    semesters: [
      {
        absence: {
          semesterExcused: 3,
          semesterUnexcused: 0,
        },
        classGroup: {
          classGroupTeachers: [
            {
              firstName: 'Dorothee',
              id: createNanoId(),
              lastName: 'Müller',
              salutation: 'ms',
            },
            {
              firstName: 'Tobias',
              id: createNanoId(),
              lastName: 'Schneider',
              salutation: 'mr',
            },
          ],
          comments: {
            performance: {
              additionalComment: text(
                'Die Klasse hat im Rahmen eines Pilotprojekts mit Tablets gearbeitet.'
              ),
              selectedTemplates: [],
            },
            student: {
              additionalComment: text(''),
              selectedTemplates: [],
            },
          },
          displayName: '3b',
          gradeLevel: 3 as GradeLevel,
          id: classGroupId,
          index: 1,
          selectedStylePreset: null,
          semesterOptions: {},
        },

        comments: {
          performance: {
            additionalComment: text(
              'Sie hat ein Betriebspraktikum im Umfang von 10 Tagen im Bereich Elektrotechnik absolviert.'
            ),
            selectedTemplates: [],
          },
          student: {
            additionalComment: text(''),
            selectedTemplates: [],
          },
        },

        curriculumItems: semester1Subjects,
        dateOfConferenceDecision: new Date(
          schoolYearId + 1,
          1,
          20
        ).toISOString(),

        dateOfReportIssue: new Date(schoolYearId + 1, 1, 15).toISOString(),
        educationTrack: 'PRIMARY',
        excludedStudentSubjectSemesters: [],
        hasPromotionRisk: true,

        isPromoted: false,

        narrativeEvaluation: text(
          'Emma arbeitet im Unterricht engagiert mit und zeigt eine positive Lernhaltung.'
        ),
        school,
        semester: {
          displayName: `1. Halbjahr ${schoolYearId}/${schoolYearId + 1}`,
          endDate: new Date(schoolYearId + 1, 0, 31).toISOString(),
          id: semester1Id,
          index: 0,
          schoolYearId,
          startDate: new Date(schoolYearId, 7, 1).toISOString(),
        },

        semesterOptions: {},
      },

      {
        absence: {
          semesterExcused: 4,
          semesterUnexcused: 1,
        },
        classGroup: {
          classGroupTeachers: [
            {
              firstName: 'Dorothee',
              id: createNanoId(),
              lastName: 'Müller',
              salutation: 'ms',
            },
            {
              firstName: 'Tobias',
              id: createNanoId(),
              lastName: 'Schneider',
              salutation: 'mr',
            },
          ],
          comments: {
            performance: {
              additionalComment: text(
                'Die Klasse hat im Rahmen eines Pilotprojekts mit Tablets gearbeitet.'
              ),
              selectedTemplates: [],
            },
            student: {
              additionalComment: text(''),
              selectedTemplates: [],
            },
          },
          displayName: '3b',
          gradeLevel: 3 as GradeLevel,
          id: classGroupId,
          index: 1,
          selectedStylePreset: null,
          semesterOptions: {},
        },

        comments: {
          performance: {
            additionalComment: text(
              'Sie hat ein Betriebspraktikum im Umfang von 12 Tagen bei der Firma "Müller & Söhne" absolviert.'
            ),
            selectedTemplates: [],
          },
          student: {
            additionalComment: text(''),
            selectedTemplates: [],
          },
        },

        curriculumItems: semester2Subjects,

        dateOfConferenceDecision: new Date(
          schoolYearId + 1,
          6,
          30
        ).toISOString(),
        dateOfReportIssue: new Date(schoolYearId + 1, 7, 15).toISOString(),

        educationTrack: 'PRIMARY',
        excludedStudentSubjectSemesters: [],
        hasPromotionRisk: null,

        isPromoted: true,

        narrativeEvaluation: text(
          `
Maxima arbeitet im Unterricht überwiegend konzentriert und zeigt Interesse an den behandelten Themen. Neue Inhalte erschließt sie sich zunehmend selbstständig und beteiligt sich angemessen am Unterrichtsgeschehen. Arbeitsaufträge setzt sie in der Regel sorgfältig um und zeigt dabei Ausdauer sowie Lernbereitschaft.

Im Umgang mit Mitschülerinnen und Mitschülern verhält sich Maxima freundlich, respektvoll und kooperativ. Sie arbeitet sowohl in Partner- als auch in Gruppenphasen zuverlässig mit und bringt eigene Ideen ein. Vereinbarte Regeln hält sie überwiegend ein und trägt zu einer positiven Lernatmosphäre bei.

Für ihre weitere Lernentwicklung ist es sinnvoll, dass Maxima ihre Arbeitsergebnisse weiterhin kritisch überprüft und ihre Selbstständigkeit konsequent ausbaut. Mit ihrer positiven Grundeinstellung und ihrer Bereitschaft, sich neuen Herausforderungen zu stellen, verfügt sie über gute Voraussetzungen, ihre Fähigkeiten weiterzuentwickeln und ihre Lernziele erfolgreich zu erreichen.
          `.trim()
        ),
        school,
        semester: {
          displayName: `2. Halbjahr ${schoolYearId}/${schoolYearId + 1}`,
          endDate: new Date(schoolYearId + 1, 6, 30).toISOString(),
          id: semester2Id,
          index: 1,
          schoolYearId,
          startDate: new Date(schoolYearId + 1, 1, 1).toISOString(),
        },

        semesterOptions: {},
      },
    ],

    student: {
      birthCountry: 'DE',
      birthDate: new Date(schoolYearId - 15, 5, 20).toISOString(),
      birthPlace: 'Admannshagen-Bargeshagen',
      firstName: 'Maximilia Emma Dorothea',
      firstNameShort: 'Maximilia ',
      id: createNanoId<Student['id']>(),
      lastName: 'von Krusenhagen',
      nationality: 'DE',
    },

    template: {
      name: 'defaultTemplate' as Template['name'],
      overrides: {
        defaultPresetsByGradeLevel: {},
        semesterOptions: {},
        styleOptions: {},
      },
      presets: {},
      semesterOptionDefinitions: [],
      styleOptionDefinitions: [],
    },
  }
}

const generateExampleData = async () => {
  const baseExmapleData = createBaseExampleDocumentData()

  const outputFile = join(STUDIO_ROOT_DIR, 'src/app/example-data/base.json')

  await writeFile(outputFile, JSON.stringify(baseExmapleData, null, 2), {
    encoding: 'utf-8',
  })

  console.log('created file at', outputFile)
}

await generateExampleData()
