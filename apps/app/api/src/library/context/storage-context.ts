import type { FileStorage } from '#api/data-sources/storage/storage.js'

export interface StorageContext {
  storage: FileStorage<'uploads' | 'temp'>
}
