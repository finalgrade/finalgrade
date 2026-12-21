import type { SubjectArea } from '#api/library/entites/curriculum-item-semester/subject-area.js'
import type { EducationTrack } from '#api/library/entites/settings/education-tracks.js'

interface CurriculumData {
  displayName: string
  description: string
  major?: boolean
  subjectArea: SubjectArea
  subjects: Array<{
    displayName: string
    availableIn: Partial<Record<EducationTrack, number[]>>
  }>
}

export const DEFAULT_CURRICULUM = [
  {
    description: '',
    displayName: 'Deutsch',
    major: true,
    subjectArea: 'LANGUAGE_ART',
    subjects: [
      {
        availableIn: {
          GYMNASIAL: [7, 8, 9, 10],
          INTERMEDIATE_SECONDARY: [7, 8, 9, 10],
          LOWER_SECONDARY: [7, 8, 9],
          PRIMARY: [1, 2, 3, 4, 5, 6],
        },
        displayName: 'Deutsch',
      },
    ],
  },
  {
    description: '',
    displayName: 'Mathematik',
    major: true,
    subjectArea: 'STEM',
    subjects: [
      {
        availableIn: {
          GYMNASIAL: [7, 8, 9, 10],
          INTERMEDIATE_SECONDARY: [7, 8, 9, 10],
          LOWER_SECONDARY: [7, 8, 9],
          PRIMARY: [1, 2, 3, 4, 5, 6],
        },
        displayName: 'Mathematik',
      },
    ],
  },
  {
    description: '',
    displayName: '1. Fremdsprache',
    major: true,
    subjectArea: 'LANGUAGE_ART',
    subjects: [
      {
        availableIn: {
          GYMNASIAL: [7, 8, 9, 10],
          INTERMEDIATE_SECONDARY: [7, 8, 9, 10],
          LOWER_SECONDARY: [7, 8, 9],
          PRIMARY: [3, 4, 5, 6],
        },
        displayName: 'Englisch',
      },
    ],
  },
  {
    description: 'Zweite Fremdsprache',
    displayName: '2. Fremdsprache',
    major: true,
    subjectArea: 'LANGUAGE_ART',
    subjects: [
      ...['Französisch', 'Latein', 'Spanisch'].map((displayName) => ({
        availableIn: {
          GYMNASIAL: [7, 8, 9, 10],
          INTERMEDIATE_SECONDARY: [7, 8, 9, 10],
          LOWER_SECONDARY: [7, 8, 9],
        },
        displayName,
      })),
    ],
  },
  {
    description: '',
    displayName: 'Biologie',
    subjectArea: 'STEM',
    subjects: [
      {
        availableIn: {
          GYMNASIAL: [7, 8, 9, 10],
          INTERMEDIATE_SECONDARY: [7, 8, 9, 10],
          LOWER_SECONDARY: [7, 8, 9],
          PRIMARY: [5, 6],
        },
        displayName: 'Biologie',
      },
    ],
  },
  {
    description: '',
    displayName: 'Chemie',
    subjectArea: 'STEM',
    subjects: [
      {
        availableIn: {
          GYMNASIAL: [7, 8, 9, 10],
          INTERMEDIATE_SECONDARY: [7, 8, 9, 10],
          LOWER_SECONDARY: [7, 8, 9],
        },
        displayName: 'Chemie',
      },
    ],
  },
  {
    description: '',
    displayName: 'Physik',
    subjectArea: 'STEM',
    subjects: [
      {
        availableIn: {
          GYMNASIAL: [7, 8, 9, 10],
          INTERMEDIATE_SECONDARY: [7, 8, 9, 10],
          LOWER_SECONDARY: [7, 8, 9],
          PRIMARY: [6],
        },
        displayName: 'Physik',
      },
    ],
  },
  {
    description: '',
    displayName: 'Geschichte',
    subjectArea: 'SOCIAL',
    subjects: [
      {
        availableIn: {
          GYMNASIAL: [7, 8, 9, 10],
          INTERMEDIATE_SECONDARY: [7, 8, 9, 10],
          LOWER_SECONDARY: [7, 8, 9],
          PRIMARY: [5, 6],
        },
        displayName: 'Geschichte',
      },
    ],
  },
  {
    description: '',
    displayName: 'Geografie',
    subjectArea: 'SOCIAL',
    subjects: [
      {
        availableIn: {
          GYMNASIAL: [7, 8, 9, 10],
          INTERMEDIATE_SECONDARY: [7, 8, 9, 10],
          LOWER_SECONDARY: [7, 8, 9],
          PRIMARY: [5, 6],
        },
        displayName: 'Geografie',
      },
    ],
  },
  {
    description: '',
    displayName: 'Musik',
    subjectArea: 'LANGUAGE_ART',
    subjects: [
      {
        availableIn: {
          GYMNASIAL: [7, 8, 9, 10],
          INTERMEDIATE_SECONDARY: [7, 8, 9, 10],
          LOWER_SECONDARY: [7, 8, 9],
          PRIMARY: [1, 2, 3, 4, 5, 6],
        },
        displayName: 'Musik',
      },
    ],
  },
  {
    description: '',
    displayName: 'Kunst und Gestaltung',
    subjectArea: 'LANGUAGE_ART',
    subjects: [
      {
        availableIn: {
          GYMNASIAL: [7, 8, 9, 10],
          INTERMEDIATE_SECONDARY: [7, 8, 9, 10],
          LOWER_SECONDARY: [7, 8, 9],
          PRIMARY: [1, 2, 3, 4, 5, 6],
        },
        displayName: 'Kunst und Gestaltung',
      },
    ],
  },
  {
    description: '',
    displayName: 'Sport',
    subjectArea: 'NONE',
    subjects: [
      {
        availableIn: {
          GYMNASIAL: [7, 8, 9, 10],
          INTERMEDIATE_SECONDARY: [7, 8, 9, 10],
          LOWER_SECONDARY: [7, 8, 9],
          PRIMARY: [1, 2, 3, 4, 5, 6],
        },
        displayName: 'Sport',
      },
    ],
  },
  {
    description: 'Religion oder das Ersatzfach Philosophieren mit Kindern',
    displayName: 'Religion/Philosophieren mit Kindern',
    subjectArea: 'SOCIAL',
    subjects: [
      {
        availableIn: {
          GYMNASIAL: [7, 8, 9, 10],
          INTERMEDIATE_SECONDARY: [7, 8, 9, 10],
          LOWER_SECONDARY: [7, 8, 9],
          PRIMARY: [1, 2, 3, 4, 5, 6],
        },
        displayName: 'Religion',
      },
      {
        availableIn: {
          GYMNASIAL: [7, 8, 9, 10],
          INTERMEDIATE_SECONDARY: [7, 8, 9, 10],
          LOWER_SECONDARY: [7, 8, 9],
          PRIMARY: [1, 2, 3, 4, 5, 6],
        },
        displayName: 'Philosophieren mit Kindern',
      },
    ],
  },
] satisfies CurriculumData[]
