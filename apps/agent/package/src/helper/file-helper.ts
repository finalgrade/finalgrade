import { stat } from 'node:fs/promises'

export const fileExists = async (filePath: string): Promise<boolean> => {
  const res = await stat(filePath)
  return res.isFile()
}
