import type { EducationTrack } from '#api/library/entites/settings/education-tracks.js'

interface CurriculumData {
  displayName: string
  description: string
  major?: boolean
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
