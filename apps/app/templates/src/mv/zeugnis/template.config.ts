import { createTemplate } from 'finalgrade/studio'

export default createTemplate({
  description:
    'Ein Zeugnis Template für Mecklenburg-Vorpommern gemäß der offiziellen Vorlage des Bildungsservers des Landes Mecklenburg-Vorpommern.',
  displayName: 'Zeugnis Mecklenburg-Vorpommern',
  documentType: 'report_card',
  germanState: 'MV',
  name: 'builtin.mv.report-card',
  orientation: 'portrait',
  pages: ['page1.tsx', 'page2.tsx'],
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
      gradeLevels: [9, 10, 11, 12, 13],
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
  })
  .addSemesterOption('behaviorAssessmentGradeZuverlässigkeit', {
    defaultValue: '',
    description: 'Die Note für die Zuverlässigkeit',
    label: 'Zuverlässigkeit Note',
    required: false,
    type: 'text',
  })
  .addSemesterOption('behaviorAssessmentGradeUmgangsformen', {
    defaultValue: '',
    description: 'Die Note für die Umgangsformen',
    label: 'Umgangsformen Note',
    required: false,
    type: 'text',
  })
  .addSemesterOption('behaviorAssessmentGradeTeamfähigkeit', {
    defaultValue: '',
    description: 'Die Note für die Teamfähigkeit',
    label: 'Teamfähigkeit Note',
    required: false,
    type: 'text',
  })
  .addStyleOption('isIntegratedComprehensiveSchool', {
    defaultValue: false,
    description:
      'Aktivieren Sie diese Option, wenn deine Schule eine integrierte Gesamtschule ist.',
    label: 'Integrierte Gesamtschule',
    type: 'boolean',
    visibility: {
      educationTracks: ['GYMNASIAL'],
    },
  })
  .addStyleOption('firstForeignLang', {
    description:
      'Gib die erste Fremdsprache an, damit sie auf dem Zeugnis ausgewiesen werden kann',
    label: 'Erste Fremdsprache',
    required: true,
    type: 'subjects',
  })
  .addStyleOption('secondForeignLang', {
    description:
      'Gib die zweite Fremdsprache an, damit sie auf dem Zeugnis ausgewiesen werden kann',
    label: 'Zweite Fremdsprache',
    required: true,
    type: 'subjects',
  })
  .addStyleOption('thirdForeignLang', {
    description:
      'Gib die dritte Fremdsprache an, damit sie auf dem Zeugnis ausgewiesen werden kann',
    label: 'Dritte Fremdsprache',
    type: 'subjects',
  })
  .addStyleOption('sport', {
    description:
      'Sport-Unterricht für die Anzeige von Sportbefreiungen auf dem Zeugnis',
    label: 'Sport',
    required: true,
    type: 'subjects',
  })
  .addStyleOption('flexibleLessons', {
    description: 'Flexible Stunden für die Anzeige auf dem Zeugnis',
    label: 'Flexible Stunden',
    type: 'subjects',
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
  .addStyleOption('hideCoatOfArms', {
    defaultValue: false,
    description:
      'Das Wappen von Mecklenburg-Vorpommern auf dem Zeugnis ausblenden, wenn es angezeigt werden würde.',
    label: 'Wappen von MV immer ausblenden',
    type: 'boolean',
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
  })
  .addStyleOption('logo', {
    description: 'Logo für das Zeugnis',
    label: 'Logo',
    type: 'image',
  })
  .addStyleOption('body-font', {
    defaultValue: 'source-serif-4',
    description: 'Schriftart für den Fließtext',
    displayName: 'Fließtext',
    fontVarName: '--font-sans',
    label: 'Schriftart',
    type: 'font',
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
      path: 'student.dateOfBirth',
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
