import type template from '../../report/template.config.js'

export type DocumentData = ReturnType<(typeof template)['useDocumentData']>

export interface SubjectGradeTableEntry {
  curriculumItemId: string
  displayName: string
  bilingual: string
  currentSemester: {
    description: string
    reportGradeValue: string
  }
  subjectArea: string
  semesterGradeValues: Array<{
    semesterId: string
    excluded: boolean
    reportGradeValue: string
  }>
}

export interface ReportDataSek2 {
  student: {
    firstName: string
    firstNameShort: string
    lastName: string
    birthDate: string
    legalAgeDate: string
    birthPlace: string
    birthCountry: string
    nationality: string
  }
  classGroup: {
    displayName: string
    gradeLevel: number
    teachers: Array<{
      id: string
      displayName: string
      title: string
    }>
  }
  school: {
    displayName: string
    address: {
      city: string
    }
    principale: {
      title: string
      displayName: string
    }
  }
  studentComment: string
  performanceComment: string
  schoolYear: {
    displayName: string
    schoolYearId: number
  }
  semester: {
    displayNumber: number
    index: number
  }
  introductoryPhase: {
    entryDate: string
    schoolName: string
  }
  qualificationPhase: {
    entryDate: string
    schoolName: string
  }
  style: {
    isCoatOfArmsVisible: boolean
    //isSealEmblemVisible: boolean
    isBilingualExamFootNoteVisible: boolean
  }
  graduation: {
    researchPaper: {
      grade: string
      subject: string
      topic: string
    }
    specialLearningAchievement: {
      grade: string
      subject: string
      topic: string
    }
  }
  subjectGradeTableEntries: {
    advanced: SubjectGradeTableEntry[]
    social: SubjectGradeTableEntry[]
    languageArt: SubjectGradeTableEntry[]
    stem: SubjectGradeTableEntry[]
    none: SubjectGradeTableEntry[]
  }
  document: {
    type: 'default' | 'leaving' | 'transition' | 'graduation'
    dateOfIssue: string
    fachhochschulReifeState: {
      isMittlereReifeReport: boolean
    }
    title: {
      main: string
      subtitle: string
    }
    signature: {
      title: string
      displayName: string
      type: 'principal' | 'coordinator'
    }
  }
}
