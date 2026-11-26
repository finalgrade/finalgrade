import { ReportGradeTypeSchema } from '@repo/api/library/entites/student-subject-semester/final-grade-type.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { useCallback } from 'react'
import { PiCalculator } from 'react-icons/pi'
import { withFieldGroup } from '@/components/forms/form.jsx'
import { gradeFormOpts } from '../../grade-selector-table/form.js'
import { calculateAverageForStudentSubjectSemester } from '../../helper/calculate-average.js'
import type { StudentSubjectSemestersFormFields } from './form.js'
import { useStudentSubjectSemestersDialog } from './use-dialog.js'

export const AutoStudentSubjectSemestersButton = withFieldGroup({
  defaultValues: gradeFormOpts.defaultValues,
  render: ({ group }) => {
    const semesterId = useStudentSubjectSemestersDialog(
      (s) => s.props?.semesterId
    )
    const subjectId = useStudentSubjectSemestersDialog(
      (s) => s.props?.subjectId
    )
    const classGroupId = useStudentSubjectSemestersDialog(
      (s) => s.props?.classGroupId
    )
    const teachingGroupId = useStudentSubjectSemestersDialog(
      (s) => s.props?.teachingGroupId
    )
    const schoolYearId = useStudentSubjectSemestersDialog(
      (s) => s.props?.schoolYearId
    )

    const handleSetStudentSubjectSemestersAutomatically =
      useCallback(async () => {
        if (
          !semesterId ||
          !subjectId ||
          (!classGroupId && !teachingGroupId) ||
          !schoolYearId
        ) {
          return
        }

        const studentSubjectSemesters = group.getFieldValue('grades')

        const result = await calculateAverageForStudentSubjectSemester({
          classGroupId: classGroupId || null,
          schoolYearId,
          semesterId,
          studentSubjectSemesters: studentSubjectSemesters.map((g) => ({
            studentId: g.studentId,
            type: ReportGradeTypeSchema.parse(g.type),
            value: g.value,
          })),
          subjectId,
          teachingGroupId: teachingGroupId || null,
        })

        const updatedGrades = studentSubjectSemesters.map((g) => {
          const calculated = result.find((r) => r.studentId === g.studentId)
          if (!calculated) {
            return g
          }

          return {
            ...g,
            type: calculated.type,
            value: calculated.value,
          } satisfies StudentSubjectSemestersFormFields['grades'][number]
        })

        group.setFieldValue('grades', updatedGrades)
      }, [
        semesterId,
        subjectId,
        classGroupId,
        teachingGroupId,
        schoolYearId,
        group,
      ])

    return (
      <IconButton
        label="Endnoten automatisch berechnen"
        onClick={handleSetStudentSubjectSemestersAutomatically}
        colorMode="brand"
        variant="decent"
      >
        <PiCalculator />
      </IconButton>
    )
  },
})
