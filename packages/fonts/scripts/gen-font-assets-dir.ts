import { join } from 'node:path'
import {
  FONTS_ROOT_DIR,
  FRONTEND_ROOT_DIR,
  STUDIO_ROOT_DIR,
} from '@repo/repo-utils/paths.js'
import { copy, ensureDir, pathExists, remove } from 'fs-extra'
import { FONT_REGISTRY } from '../src/registry.js'

const APP_FRONTEND_FONT_DIR = join(FRONTEND_ROOT_DIR, 'public', 'fonts')
const STUDIO_FONT_DIR = join(STUDIO_ROOT_DIR, 'public', 'fonts')
const TARGET_FONT_DIRS = [APP_FRONTEND_FONT_DIR, STUDIO_FONT_DIR]

const getVariantFileName = (src: string, fontId: string) => {
  const expectedPrefix = `/fonts/${fontId}/`
  if (!src.startsWith(expectedPrefix)) {
    throw new Error(
      `Invalid src "${src}" for font "${fontId}". Expected prefix "${expectedPrefix}".`
    )
  }

  const fileName = src.slice(expectedPrefix.length)
  if (!fileName) {
    throw new Error(`Missing file name in src "${src}" for font "${fontId}".`)
  }

  return fileName
}

const copyFontAssets = async () => {
  await Promise.all(
    TARGET_FONT_DIRS.map((targetDir) => {
      return ensureDir(targetDir)
    })
  )

  // clean root font directories
  for (const targetRoot of TARGET_FONT_DIRS) {
    await remove(targetRoot)
  }

  for (const font of FONT_REGISTRY) {
    const packageFilesDir = join(
      FONTS_ROOT_DIR,
      'node_modules',
      '@fontsource-variable',
      font.id,
      'files'
    )

    const packageDirExists = await pathExists(packageFilesDir)
    if (!packageDirExists) {
      throw new Error(
        `Missing source dir for font "${font.id}": ${packageFilesDir}`
      )
    }

    const fileNames = [
      ...new Set(
        font.variants.map((variant) => {
          return getVariantFileName(variant.src, font.id)
        })
      ),
    ]

    for (const targetRoot of TARGET_FONT_DIRS) {
      const targetFontDir = join(targetRoot, font.id)

      await ensureDir(targetFontDir)

      for (const fileName of fileNames) {
        const sourceFile = join(packageFilesDir, fileName)
        const sourceExists = await pathExists(sourceFile)

        if (!sourceExists) {
          throw new Error(
            `Source file not found for font "${font.id}": ${sourceFile}`
          )
        }

        const targetFile = join(targetFontDir, fileName)
        console.log(`Copying ${font.id}`)
        await copy(sourceFile, targetFile)
      }
    }
  }
}

copyFontAssets()
  .then(() => {
    console.log('Font assets copied to app and studio public directories.')
  })
  .catch((error) => {
    console.error('Failed to generate font assets.', error)
    process.exitCode = 1
  })
