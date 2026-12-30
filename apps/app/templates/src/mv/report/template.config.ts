import { createTemplate } from 'finalgrade/studio'

export default createTemplate({
  description:
    'Ein Zeugnis Template für Mecklenburg-Vorpommern gemäß der offiziellen Vorlage des Bildungsservers des Landes Mecklenburg-Vorpommern.',
  displayName: 'Zeugnis Mecklenburg-Vorpommern',
  documentType: 'report_card',
  germanState: 'MV',
  name: 'builtin.mv.report-card',
  orientation: 'portrait',
  validFromSemester: {
    schoolYearId: 2026,
    semesterIndex: 0,
  },
})
  .addSemesterOption('documentType', {
    defaultValue: 'default',
    description: 'Wählen Sie den Typ des Zeugnisses aus.',
    label: 'Zeugnistyp',
    options: [
      {
        label: 'Versetzungszeugnis',
        value: 'default',
      },
      {
        label: 'Abgangszeugnis',
        value: 'leaving',
      },
      {
        label: 'Übergangszeugnis',
        value: 'transition',
      },
      {
        label: 'Abschlusszeugnis',
        value: 'graduation',
      },
    ],
    type: 'single-select',
  })
  .addSemesterOption('nextSchoolAfterTransition', {
    defaultValue: '',
    description:
      'Geben Sie die nächste Schule an, in die der Schüler übertritt, damit sie auf dem Zeugnis ausgewiesen werden kann.',
    label: 'Nächste Schule',
    required: true,
    type: 'text',
    visibility: {
      educationTracks: ['GYMNASIAL', 'INTERMEDIATE_SECONDARY'],
      gradeLevels: [6, 7, 8, 9, 10],
      rules: [
        {
          when: {
            eq: 'transition',
            path: 'activeSemester.semesterOptions.documentType',
          },
        },
      ],
      semesterIndex: 0,
    },
  })
  .addSemesterOption('sportExemption', {
    defaultValue: false,
    description:
      'Aktivieren Sie diese Option, wenn der Schüler vom Sportunterricht befreit ist.',
    label: 'Befreiung vom Sportunterricht',
    type: 'boolean',
    visibility: {
      gradeLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    },
  })
  .addSemesterOption('hasNotPassedProbationaryPeriod', {
    defaultValue: false,
    description: 'Schüler hat Probezeit in Jahrgangsstufe 7 nicht bestanden',
    label: 'Probezeit bestanden',
    type: 'boolean',
    visibility: {
      educationTracks: ['GYMNASIAL'],
      gradeLevels: [7],
    },
  })
  .addSemesterOption('educationTrackRecommendation', {
    defaultValue: 'not_specified',
    description:
      'Gib die Empfehlung für den Bildungsgang an, damit sie auf dem Zeugnis ausgewiesen werden kann',
    label: 'Empfehlung für den Bildungsgang',
    options: [
      {
        label: 'nicht festgelegt',
        value: 'not_specified',
      },
      {
        label: 'gymnasial',
        value: 'gymnasial',
      },
      {
        label: 'nichtgymnasial',
        value: 'non_gymnasial',
      },
    ],
    type: 'single-select',
    visibility: {
      gradeLevels: [6],
      semesterIndex: 0,
    },
  })
  .addSemesterOption('hasReachedFirstForeignLanguageLevel', {
    defaultValue: true,
    description:
      'Der Schüler wurde durchgehend in der ersten Fremdsprache unterrichtet',
    label: 'Durchgehender Unterricht in der ersten Fremdsprache',
    type: 'boolean',
    visibility: {
      gradeLevels: [9, 10],
      semesterIndex: 1,
    },
  })
  .addSemesterOption('hasReachedSecondForeignLanguageLevel', {
    defaultValue: true,
    description:
      'Der Schüler wurde durchgehend in der zweiten Fremdsprache unterrichtet',
    label: 'Durchgehender Unterricht in der zweiten Fremdsprache',
    type: 'boolean',
    visibility: {
      gradeLevels: [9, 10],
      semesterIndex: 1,
    },
  })
  .addSemesterOption('hasMittlereReife', {
    defaultValue: false,
    description:
      'Der Schüler verlässt das Gymnasium und hat die mittlere Reife erworben',
    label: 'Mittlere Reife erworben',
    type: 'boolean',
    visibility: {
      educationTracks: ['GYMNASIAL'],
      gradeLevels: [10, 11, 12, 13],
      semesterIndex: 1,
    },
  })
  .addSemesterOption('reportOverallGrade', {
    defaultValue: '',
    description: 'Die Gesamtnote, die auf dem Zeugnis ausgewiesen werden soll',
    label: 'Gesamtnote',
    required: true,
    type: 'text',
    visibility: {
      educationTracks: [
        'INTERMEDIATE_SECONDARY',
        'LOWER_SECONDARY',
        'GYMNASIAL',
      ],
      gradeLevels: [9, 10],
      rules: [
        {
          when: {
            eq: 'graduation',
            path: 'activeSemester.semesterOptions.documentType',
          },
        },
      ],
      semesterIndex: 1,
    },
  })
  .addSemesterOption('hasSpecialEducationalNeeds', {
    defaultValue: false,
    description:
      'Der Schüler hat sonderpädagogische Förderbedarf im Bereich Lernen',
    label: 'Förderschwerpunkt Lernen',
    type: 'boolean',
    visibility: {
      gradeLevels: [9],
      semesterIndex: 1,
    },
  })
  .addSemesterOption('behaviorAssessmentGradeFleiß', {
    defaultValue: '',
    description: 'Die Note für das Arbeitsverhalten',
    label: 'Fleiß Note',
    required: false,
    type: 'text',
    visibility: {
      gradeLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    },
  })
  .addSemesterOption('behaviorAssessmentGradeZuverlässigkeit', {
    defaultValue: '',
    description: 'Die Note für die Zuverlässigkeit',
    label: 'Zuverlässigkeit Note',
    required: false,
    type: 'text',
    visibility: {
      gradeLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    },
  })
  .addSemesterOption('behaviorAssessmentGradeUmgangsformen', {
    defaultValue: '',
    description: 'Die Note für die Umgangsformen',
    label: 'Umgangsformen Note',
    required: false,
    type: 'text',
    visibility: {
      gradeLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    },
  })
  .addSemesterOption('behaviorAssessmentGradeTeamfähigkeit', {
    defaultValue: '',
    description: 'Die Note für die Teamfähigkeit',
    label: 'Teamfähigkeit Note',
    required: false,
    type: 'text',
    visibility: {
      gradeLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    },
  })
  .addStyleOption('isIntegratedComprehensiveSchool', {
    defaultValue: false,
    description:
      'Aktivieren Sie diese Option, wenn deine Schule eine integrierte Gesamtschule ist.',
    label: 'Integrierte Gesamtschule',
    type: 'boolean',
    visibility: {
      educationTracks: ['GYMNASIAL'],
      gradeLevels: [5, 6, 7, 8, 9, 10],
    },
  })
  .addStyleOption('firstForeignLang', {
    description:
      'Gib die erste Fremdsprache an, damit sie auf dem Zeugnis ausgewiesen werden kann',
    label: 'Erste Fremdsprache',
    required: true,
    type: 'subjects',
    visibility: {
      gradeLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    },
  })
  .addStyleOption('secondForeignLang', {
    description:
      'Gib die zweite Fremdsprache an, damit sie auf dem Zeugnis ausgewiesen werden kann',
    label: 'Zweite Fremdsprache',
    required: true,
    type: 'subjects',
    visibility: {
      gradeLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    },
  })
  .addStyleOption('thirdForeignLang', {
    description:
      'Gib die dritte Fremdsprache an, damit sie auf dem Zeugnis ausgewiesen werden kann',
    label: 'Dritte Fremdsprache',
    type: 'subjects',
    visibility: {
      gradeLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    },
  })
  .addStyleOption('sport', {
    description:
      'Sport-Unterricht für die Anzeige von Sportbefreiungen auf dem Zeugnis',
    label: 'Sport',
    required: true,
    type: 'subjects',
    visibility: {
      gradeLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    },
  })
  .addStyleOption('flexibleLessons', {
    description: 'Flexible Stunden für die Anzeige auf dem Zeugnis',
    label: 'Flexible Stunden',
    type: 'subjects',
    visibility: {
      gradeLevels: [5, 6, 7, 8, 9, 10],
    },
  })
  .addSemesterOption('flexibleSubjectsOverallGrade', {
    defaultValue: '',
    description: 'Gesamtnote für die Angebote aus den flexiblen Stunden',
    label: 'GesamtNote für flexible Stunden',
    required: true,
    type: 'text',
    visibility: {
      gradeLevels: [7, 8, 9, 10],
      rules: [
        {
          when: {
            empty: false,
            path: 'activeSemester.styleOptions.flexibleLessons',
          },
        },
      ],
    },
  })
  .addSemesterOption('schoolNameOfIntroductoryPhase', {
    defaultValue: '',
    description: 'Freilassen, wenn es sich dabei um diese Schule handelt',
    label: 'Name der Schule der Einführungsphase',
    persistence: 'permanent',
    required: false,
    type: 'text',
    visibility: {
      gradeLevels: [11, 12],
    },
  })
  .addSemesterOption('dateOfIntroductoryPhase', {
    defaultValue: null,
    description: 'Eintritt in die Einführungsphase',
    label: 'Datum des Eintritts in die Einführungsphase',
    persistence: 'permanent',
    required: true,
    type: 'date',
    visibility: {
      gradeLevels: [11, 12],
    },
  })
  .addSemesterOption('schoolNameOfQualificationPhase', {
    defaultValue: '',
    description: 'Freilassen, wenn es sich dabei um diese Schule handelt',
    label: 'Name der Schule der Qualifikationsphase',
    persistence: 'permanent',
    required: false,
    type: 'text',
    visibility: {
      gradeLevels: [12],
    },
  })
  .addSemesterOption('dateOfQualificationPhase', {
    defaultValue: null,
    description:
      'Freilassen, um automatisch das Datum der Einführungsphase zu ermitteln',
    label: 'Eintritt in die Qualifikationsphase',
    persistence: 'permanent',
    required: true,
    type: 'date',
    visibility: {
      gradeLevels: [12],
    },
  })
  .addSemesterOption('performanceComment', {
    defaultValue: '',
    description: 'Bemerkung zu Leistung',
    label: 'Bemerkungstext unter den Leistungen des Semesters',
    required: false,
    type: 'text',
    visibility: {
      gradeLevels: [11, 12],
    },
  })
  .addStyleOption('designs', {
    defaultValue: 'classic',
    description: 'Wähle das Design für das Zeugnis',
    label: 'Designs',
    options: [
      { label: 'klassisch', value: 'classic' },
      { label: 'modern', value: 'modern' },
    ],
    type: 'single-select',
  })
  .addStyleOption('behaviorAssessmentType', {
    defaultValue: 'numeric',
    description:
      'Wähle aus, wie das Arbeits- und Sozialverhalten auf dem Zeugnis dargestellt werden soll.',
    label: 'Arbeits- und Sozialverhalten',
    options: [
      { label: 'Worturteil', value: 'narrative' },
      { label: 'Kopfnoten', value: 'numeric' },
    ],
    type: 'single-select',
    visibility: {
      gradeLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    },
  })
  .addStyleOption('body-font', {
    defaultValue: 'source-serif-4',
    description: 'Schriftart für den Fließtext',
    displayName: 'Fließtext',
    fontVarName: '--font-sans',
    label: 'Schriftart',
    type: 'font',
  })
  .addStyleOption('schoolSignatureType', {
    defaultValue: 'principal',
    description:
      'Wähle aus, welche Position auf dem Zeugnis unterschreiben soll.',
    label: 'Unterschrift',
    options: [
      { label: 'Schulleiter/in', value: 'principal' },
      { label: 'Koordinator/in', value: 'coordinator' },
    ],
    type: 'single-select',
  })
  .addStylePreset('modern', {
    description: 'Standard Template Preset',
    displayName: 'Standard',
    styleOptions: {
      'body-font': 'source-serif-4',
      designs: 'modern',
    },
  })
  .addValidator({
    description: 'Das Geburtsdatum muss für dieses Zeugnis angegeben werden.',
    level: 'error',
    title: 'Geburtsdatum fehlt',
    when: {
      empty: true,
      path: 'student.birthDate',
    },
  })
  .addValidator({
    description:
      'Das Datum der Klassenkonferenzentscheidung muss angegeben werden.',
    level: 'error',
    title: 'Datum der Klassenkonferenzentscheidung fehlt',
    when: {
      empty: true,
      path: 'activeSemester.dateOfClassConferenceDecision',
    },
  })
