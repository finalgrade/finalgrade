import { expect, expectTypeOf, test } from 'vitest'
import z from 'zod'
import {
  SchemaMigrationError,
  UnsupportedSchemaVersionError,
} from './errors.js'
import { VersionedSchema } from './index.js'

const schema = new VersionedSchema(
  'v1',
  z.object({ name: z.string() })
).addVersion(
  'v2',
  z.object({ isActive: z.boolean(), name: z.string() }),
  (old) => ({ ...old, isActive: true })
)

test('getSchema is typesafe for version name and result', () => {
  expectTypeOf(schema.getSchema('v1')).toEqualTypeOf<
    z.ZodObject<{ name: z.ZodString }, z.core.$strip>
  >()
  expectTypeOf(schema.getSchema('v2')).toEqualTypeOf<
    z.ZodObject<{ isActive: z.ZodBoolean; name: z.ZodString }, z.core.$strip>
  >()
  expectTypeOf(schema.currentSchema).toEqualTypeOf(schema.getSchema('v2'))

  // @ts-expect-error unknown version
  expect(() => schema.getSchema('v3')).toThrow(UnsupportedSchemaVersionError)
})

test('migrates stored data up to the current version', () => {
  const stored = JSON.stringify({
    data: { name: 'Sydney' },
    schemaVersion: 'v1',
  })

  expect(schema.fromStore(stored)).toEqual({ isActive: true, name: 'Sydney' })
})

test('toStore writes the current version name', () => {
  const stored = schema.toStore({ isActive: false, name: 'Sydney' })

  expect(JSON.parse(stored)).toEqual({
    data: { isActive: false, name: 'Sydney' },
    schemaVersion: 'v2',
  })
  expect(schema.fromStore(stored)).toEqual({ isActive: false, name: 'Sydney' })
})

test('rejects unknown versions and failing migrations', () => {
  expect(() =>
    schema.fromStore(JSON.stringify({ data: {}, schemaVersion: 'v3' }))
  ).toThrow(UnsupportedSchemaVersionError)

  expect(() =>
    schema.fromStore(JSON.stringify({ data: { name: 1 }, schemaVersion: 'v1' }))
  ).toThrow()

  const failing = new VersionedSchema('v1', z.object({})).addVersion(
    'v2',
    z.object({ id: z.string() }),
    () => ({ id: 1 as unknown as string })
  )

  expect(() =>
    failing.fromStore(JSON.stringify({ data: {}, schemaVersion: 'v1' }))
  ).toThrow(SchemaMigrationError)
})
