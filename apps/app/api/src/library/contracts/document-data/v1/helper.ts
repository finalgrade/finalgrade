import { getByKey } from '@repo/utils'
import { unique } from 'remeda'
import type { CurriculumItem } from '#api/library/entites/curriculum-item/curriculum-item.js'
import type { Student } from '#api/library/entites/student/student.js'
import type { Subject } from '#api/library/entites/subject/subject.js'
import type { OptionDefinition } from '#api/library/entites/templates/options/definitions/index.js'
import {
  type SubjectSelectOptionTypeValue,
  SubjectSelectOptionTypeValueSchema,
} from '#api/library/entites/templates/options/definitions/subject.js'
import type { OptionValueOverrideMap } from '#api/library/entites/templates/options/option-override.js'
import type { ResolvedOptionValueMap } from '#api/library/entites/templates/options/option-value-map.js'
import type { Upload } from '#api/library/entites/uploads/upload.js'
import { createSafeTemplateFontVarName } from '#api/library/services/document/helper/font.js'
import { AllowedImageMimetypeSchema } from '#api/library/services/uploads/const.js'
import { createImageUrl } from '#api/library/services/uploads/create-img-url.js'
import type { MinimalUpload } from '../../../entites/document-data/output/types.js'
import type { ImageOptionValue } from './types.js'

export const getDefaultTemplateOptionValues = ({
  optionDefinitions,
}: {
  optionDefinitions: OptionDefinition[]
}): OptionValueOverrideMap => {
  const optionsWithDefaultValues: OptionValueOverrideMap = {}

  optionDefinitions.forEach((option) => {
    if (option.type === 'option-type-parsing-error-fallback') {
      return
    }

    if (option.type === 'image') {
      optionsWithDefaultValues[option.id] = { value: '' }
      return
    }

    if (option.type === 'subjects') {
      optionsWithDefaultValues[option.id] = { value: [] }
      return
    }

    optionsWithDefaultValues[option.id] = { value: option.defaultValue }
  })

  return optionsWithDefaultValues
}

export const prepareOptionValues = ({
  optionDefinitions,
  optionValueMap,
  origin,
  uploads,
  studentId,
  subjects,
}: {
  optionDefinitions: OptionDefinition[]
  optionValueMap: OptionValueOverrideMap
  origin: string
  uploads: MinimalUpload[]
  studentId: Student['id']
  subjects: Array<{
    id: Subject['id']
    curriculumItemId: CurriculumItem['id']
  }>
}): ResolvedOptionValueMap => {
  const modifiedOptionValues: ResolvedOptionValueMap = {}

  const uploadMap = new Map<MinimalUpload['id'], MinimalUpload>()
  uploads.forEach((upload) => {
    uploadMap.set(upload.id, upload)
  })

  const subjectByCurriculumItemIdMap = new Map<
    CurriculumItem['id'],
    Subject['id'][]
  >()

  subjects.forEach((subject) => {
    subjectByCurriculumItemIdMap
      .getOrInsert(subject.curriculumItemId, [])
      .push(subject.id)
  })

  optionDefinitions.forEach((option) => {
    if (option.type === 'option-type-parsing-error-fallback') {
      return
    }

    if (option.type === 'image') {
      const uploadId = getByKey(optionValueMap, option.id)
        ?.value as Upload['id']
      const upload = uploadMap.get(uploadId)

      if (
        !upload ||
        !AllowedImageMimetypeSchema.safeParse(upload.mimeType).success
      ) {
        modifiedOptionValues[option.id] = null as ImageOptionValue
        return
      }

      // replace the upload id with the actual image url for image options
      modifiedOptionValues[option.id] = {
        src: createImageUrl({
          imageSize: 'original',
          origin,
          uploadId: upload.id,
        }),
      } satisfies ImageOptionValue

      return
    }

    if (option.type === 'font') {
      // return the font var name instead of the font id

      modifiedOptionValues[option.id] = createSafeTemplateFontVarName(
        option.fontVarName,
        {
          fallback: {
            optionId: option.id,
            studentId,
          },
        }
      )
      return
    }

    if (option.type === 'subjects') {
      const parsedValue = SubjectSelectOptionTypeValueSchema.safeParse(
        getByKey(optionValueMap, option.id)?.value
      )
      const currentValue: SubjectSelectOptionTypeValue = parsedValue.success
        ? parsedValue.data
        : []

      // add all subjectIds of curriculumItems to empty subjectIds
      const valueWithAllSubjectIds = currentValue.map((entry) => {
        if (entry.subjectIds.length > 0) {
          return { ...entry }
        }

        const subjectIdsOfCurriculumItem = unique(
          subjectByCurriculumItemIdMap.get(entry.curriculumItemId) || []
        )

        return {
          curriculumItemId: entry.curriculumItemId,
          subjectIds: [...subjectIdsOfCurriculumItem],
        }
      })

      modifiedOptionValues[option.id] = valueWithAllSubjectIds
      return
    }

    const override = getByKey(optionValueMap, option.id)

    if (override) {
      modifiedOptionValues[option.id] = override.value
    }
  })

  return modifiedOptionValues
}
