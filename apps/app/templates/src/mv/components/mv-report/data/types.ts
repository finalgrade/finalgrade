import type template from '../../../zeugnis/template.config.js'

export type DocumentData = ReturnType<(typeof template)['useDocumentData']>

export interface SubjectGradeTableEntry {
  curriculumItemId: DocumentData['activeSemester']['curriculumItems'][number]['id']
  isMajor: boolean
  displayName: string
  info: string
  suffix: string
  reportGradeValue: string
  achievementLevel: 'B' | 'M' | 'G' | null
}

export interface ReportData {
  student: {
    firstName: string
    firstNameShort: string
    lastName: string
    dateOfBirth: string
    educationTrack: DocumentData['activeSemester']['educationTrack']
  }
  classGroup: {
    displayName: string
    gradeLevel: number
    nextGradeLevel: number
    teachers: Array<{
      id: string
      displayName: string
      title: string
    }>
  }
  absence: {
    total: string
    totalExcused: string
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
    isIntegratedComprehensiveSchool: boolean
  }
  studentComment: string
  schoolYear: {
    displayName: string
    schoolYearId: number
  }
  semester: {
    index: number
  }
  isGymnasialLevel2: boolean
  isSchoolEntryPhase: boolean
  style: {
    isAbsenceVisible: boolean
    isGradeExplanationVisible: boolean
    isCoatOfArmsVisible: boolean
    isStudentBehaviorAssessmentVisible: boolean
    isGradeTableVisible: boolean
    isCommentVisible: boolean
    isAchievementLevelVisible: boolean
    isSealEmblemVisible: boolean
    behaviorAssessmentType: 'narrative' | 'numeric'
  }
  behaviorAssessment: {
    narrative: string
    grades: {
      fleiß: string
      zuverlässigkeit: string
      umgangsformen: string
      teamfähigkeit: string
    }
  }
  nextSchoolAfterTransition: string
  reportOverallGrade: string
  flexibleSubjectsOverallGrade: string
  subjectGradeTableEntry: {
    major: SubjectGradeTableEntry[]
    minor: SubjectGradeTableEntry[]
    flexible: SubjectGradeTableEntry[]
  }
  document: {
    type: 'default' | 'leaving' | 'transition' | 'graduation'
    dateOfIssue: string
    mittlereReifeReportState: {
      isMittlereReifeReport: boolean
      isQualified: boolean
      isGymnasial: boolean
    }
    isFörderSchwerpunktLernenReport: boolean
    isFinalBerufsreifeReport: boolean
    isExtraBerufsreifeReport: boolean
    title: {
      mainTitle: {
        main: string
        subtitle: string
      }
      subtitle: string
      schoolYearText: string
    }
  }
}
