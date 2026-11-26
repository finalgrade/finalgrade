import { getByKey } from '@repo/utils'
import type { FontId } from '#api/library/entites/font/font-id.js'
import type { Student } from '#api/library/entites/student/student.js'
import type { OptionDefinition } from '#api/library/entites/templates/options/definitions/index.js'
import type { OptionId } from '#api/library/entites/templates/options/option-id.js'
import type { OptionValueOverrideMap } from '#api/library/entites/templates/options/option-override.js'

export const createSafeTemplateFontVarName = (
  fontVarName: string | undefined,
  {
    fallback: { optionId, studentId },
  }: {
    fallback: {
      optionId: OptionId
      studentId: Student['id']
    }
  }
): string => {
  if (fontVarName) {
    return fontVarName
  }

  // Since it might be possible to set templatestylepresets per student,
  // the font could differ from student to student.
  // To prevent the font variable names from overwriting each other,
  //  we use the studentId as a prefix.
  return `--font-student-${studentId}-styleOption-${optionId}`
}

export const getFontSlotsFromTemplateOptions = ({
  studentId,
  optionDefinitions,
  optionValueMap,
}: {
  optionDefinitions: OptionDefinition[]
  optionValueMap: OptionValueOverrideMap
  studentId: Student['id']
}): Map<FontId, Set<string>> => {
  const fontIds = new Map<FontId, Set<string>>()

  optionDefinitions.forEach((option) => {
    if (option.type === 'font') {
      const fontId = getByKey(optionValueMap, option.id)?.value as
        | FontId
        | undefined

      if (!fontId) {
        return
      }

      const fontVarName = createSafeTemplateFontVarName(option.fontVarName, {
        fallback: {
          optionId: option.id,
          studentId,
        },
      })

      fontIds.getOrInsert(fontId, new Set()).add(fontVarName)
    }
  })

  return fontIds
}
