import { readdir } from 'node:fs/promises'

export const findOnlyFile = async (dir: string): Promise<string | null> => {
  try {
    const files = await readdir(dir)

    if (files.length === 0) {
      return null
    }

    if (files.length > 1) {
      throw new Error(
        `Expected only one file in directory ${dir}, but found ${files.length}`
      )
    }

    return files[0]
  } catch (error) {
    console.error('Error finding only file:', error)
    return null
  }
}
