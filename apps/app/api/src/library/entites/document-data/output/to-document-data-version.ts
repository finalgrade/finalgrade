import { toDocumentDataV1 } from '../../../contracts/document-data/v1/to-document-data.js'
import type { DocumentData } from '../document-data.js'
import type {
  DocumentDataOfAnyVersion,
  DocumentDataVersionOptions,
} from './types.js'

export const toDocumentDataVersion = (
  documentData: DocumentData,
  options: DocumentDataVersionOptions
): DocumentDataOfAnyVersion => {
  if (options.version === 'v1') {
    return toDocumentDataV1(documentData, options)
  }

  throw new Error(`There is no version of name "${options.version}"`)
}
