import type { EducationTrack } from '#api/library/entites/settings/education-tracks.js'

interface CurriculumData {
  displayName: string
  description: string
  major?: boolean
  subjects: Array<{
    displayName: string
    description: string
    educationTracks: EducationTrack[]
  }>
}

export const DEFAULT_CURRICULUM: CurriculumData[] = [
  {
    description:
      'Sprachliche Bildung, Literatur, Kommunikation und Textkompetenz',
    displayName: 'Deutsch',
    major: true,
    subjects: [
      {
        description:
          'Unterricht in deutscher Sprache, Literatur, Grammatik, Rechtschreibung, Lesen, Schreiben und mündlicher Kommunikation',
        displayName: 'Deutsch',
        educationTracks: [
          'PRIMARY',
          'INTERMEDIATE_SECONDARY',
          'LOWER_SECONDARY',
          'GYMNASIAL',
        ],
      },
    ],
  },
  {
    description:
      'Mathematische Grundbildung, Problemlösen und abstraktes Denken',
    displayName: 'Mathematik',
    major: true,
    subjects: [
      {
        description:
          'Unterricht in Zahlen, Größen, Funktionen, Geometrie, Stochastik und mathematischem Modellieren',
        displayName: 'Mathematik',
        educationTracks: [
          'PRIMARY',
          'INTERMEDIATE_SECONDARY',
          'LOWER_SECONDARY',
          'GYMNASIAL',
        ],
      },
    ],
  },
  {
    description: 'Englisch',
    displayName: '1. Fremdsprachen',
    major: true,
    subjects: [
      {
        description: '',
        displayName: 'Englisch',
        educationTracks: [
          'PRIMARY',
          'INTERMEDIATE_SECONDARY',
          'LOWER_SECONDARY',
          'GYMNASIAL',
        ],
      },
    ],
  },
  {
    description: 'Französisch, Spanisch oder Latein',
    displayName: '2. Fremdsprachen',
    major: true,
    subjects: [
      {
        description: '',
        displayName: 'Franösisch',
        educationTracks: [
          'INTERMEDIATE_SECONDARY',
          'LOWER_SECONDARY',
          'GYMNASIAL',
        ],
      },
      {
        description: '',
        displayName: 'Latein',
        educationTracks: [
          'INTERMEDIATE_SECONDARY',
          'LOWER_SECONDARY',
          'GYMNASIAL',
        ],
      },
    ],
  },
  {
    description: 'Biologie',
    displayName: 'Biologie',
    subjects: [
      {
        description: '',
        displayName: 'Biologie',
        educationTracks: [
          'INTERMEDIATE_SECONDARY',
          'LOWER_SECONDARY',
          'GYMNASIAL',
        ],
      },
    ],
  },
  {
    description: 'Chemie',
    displayName: 'Chemie',
    subjects: [
      {
        description: '',
        displayName: 'Chemie',
        educationTracks: [
          'INTERMEDIATE_SECONDARY',
          'LOWER_SECONDARY',
          'GYMNASIAL',
        ],
      },
    ],
  },
  {
    description: 'Physik',
    displayName: 'Physik',
    subjects: [
      {
        description: '',
        displayName: 'Physik',
        educationTracks: [
          'INTERMEDIATE_SECONDARY',
          'LOWER_SECONDARY',
          'GYMNASIAL',
        ],
      },
    ],
  },
  {
    description: '',
    displayName: 'Geschichte',
    subjects: [
      {
        description: '',
        displayName: 'Geschichte',
        educationTracks: [
          'INTERMEDIATE_SECONDARY',
          'LOWER_SECONDARY',
          'GYMNASIAL',
        ],
      },
    ],
  },
  {
    description: '',
    displayName: 'Geografie',
    subjects: [
      {
        description: '',
        displayName: 'Geografie',
        educationTracks: [
          'INTERMEDIATE_SECONDARY',
          'LOWER_SECONDARY',
          'GYMNASIAL',
        ],
      },
    ],
  },
  {
    description: '',
    displayName: 'Musik',
    subjects: [
      {
        description: '',
        displayName: 'Musik',
        educationTracks: [
          'PRIMARY',
          'INTERMEDIATE_SECONDARY',
          'LOWER_SECONDARY',
          'GYMNASIAL',
        ],
      },
    ],
  },
  {
    description: '',
    displayName: 'Kunst und Gestaltung',
    subjects: [
      {
        description: '',
        displayName: 'Kunst und Gestaltung',
        educationTracks: [
          'PRIMARY',
          'INTERMEDIATE_SECONDARY',
          'LOWER_SECONDARY',
          'GYMNASIAL',
        ],
      },
    ],
  },
  {
    description: 'Bewegung, Gesundheit, Körpererfahrung und soziales Lernen',
    displayName: 'Sport',
    subjects: [
      {
        description: '',
        displayName: 'Sport',
        educationTracks: [
          'PRIMARY',
          'INTERMEDIATE_SECONDARY',
          'LOWER_SECONDARY',
          'GYMNASIAL',
        ],
      },
    ],
  },
  {
    description: 'Religion und Philosophie',
    displayName: 'Religion/Philosophie',
    subjects: [
      {
        description: 'Religionslehre',
        displayName: 'Religion',
        educationTracks: [
          'PRIMARY',
          'INTERMEDIATE_SECONDARY',
          'LOWER_SECONDARY',
          'GYMNASIAL',
        ],
      },
      {
        description: 'Philosophie und Ethik',
        displayName: 'Philosophie',
        educationTracks: [
          'PRIMARY',
          'INTERMEDIATE_SECONDARY',
          'LOWER_SECONDARY',
          'GYMNASIAL',
        ],
      },
    ],
  },
]
