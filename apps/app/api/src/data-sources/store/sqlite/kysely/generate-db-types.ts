import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ConnectionStringParser, generate, getDialect } from 'kysely-codegen'
import { DB_DEV_TEST_FILE_NAME } from '#api/constants/test-db.js'

const OUT_FILE = join(import.meta.dirname, 'db-types.gen.ts')
const DIALECT_NAME = 'sqlite'

const connectionStringParser = new ConnectionStringParser()
const { connectionString } = connectionStringParser.parse({
  connectionString: DB_DEV_TEST_FILE_NAME,
  dialect: DIALECT_NAME,
})

const dialect = getDialect(DIALECT_NAME, {})
const db = await dialect.introspector.connect({ connectionString, dialect })

const output = await generate({ db, dialect })

await db.destroy()

//

const prefixAllInterfaces = (str: string, prefix: string): string => {
  const regExp = /export interface\s*(\w*)\s* {/g

  let copy = str

  const arr = [...str.matchAll(regExp)]

  arr.forEach((match) => {
    const [, interfaceName] = match
    // keep spaces before the interface name to prevent replacing other occurrences
    const prefixedInterface = `${prefix}${interfaceName}`
    copy = copy.replaceAll(` ${interfaceName}`, ` ${prefixedInterface}`)
  })

  return copy
}

const modifiedOutput = prefixAllInterfaces(output, 'Sqlite')

await writeFile(OUT_FILE, modifiedOutput, 'utf-8')

console.log(`Generated DB types written to ${OUT_FILE}`)
