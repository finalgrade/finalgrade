import type { Kysely } from 'kysely'

export const up = async (db: Kysely<any>): Promise<void> => {
  // ── Tables with no FK dependencies

  // tenants
  // ----------------------------------------------------------------
  await db.schema
    .createTable('tenants')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('slug', 'text', (col) => col.notNull())
    .addColumn('data', 'json', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .addColumn('updatedAt', 'integer', (col) => col.notNull())
    .addColumn('deletedAt', 'integer')
    .execute()
  await db.schema
    .createIndex('tenants_slug_unique')
    .unique()
    .on('tenants')
    .column('slug')
    .execute()
  await db.schema
    .createIndex('tenants_deletedAt_idx')
    .on('tenants')
    .column('deletedAt')
    .execute()

  // backups
  // ----------------------------------------------------------------
  await db.schema
    .createTable('backups')
    .addColumn('id', 'text', (col) => col.primaryKey().notNull())
    .addColumn('tenantId', 'text', (col) =>
      col.references('tenants.id').onDelete('cascade').notNull()
    )
    .addColumn('data', 'json', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .execute()

  await db.schema
    .createIndex('backups_tenantId_idx')
    .on('backups')
    .column('tenantId')
    .execute()

  // audits
  // ----------------------------------------------------------------
  await db.schema
    .createTable('audits')
    .addColumn('id', 'integer', (col) =>
      col.primaryKey().autoIncrement().notNull()
    )
    .addColumn('actionType', 'text', (col) => col.notNull())
    .addColumn('entityType', 'text', (col) => col)
    .addColumn('entityId', 'text', (col) => col)
    .addColumn('data', 'json', (col) => col.notNull())
    .addColumn('createdAt', 'integer', (col) => col.notNull())
    .execute()

  await db.schema
    .createIndex('audits_actionType_idx')
    .on('audits')
    .column('actionType')
    .execute()

  await db.schema
    .createIndex('audits_entityType_entityId_idx')
    .on('audits')
    .columns(['entityType', 'entityId'])
    .execute()

  await db.schema
    .createIndex('audits_createdAt_idx')
    .on('audits')
    .column('createdAt')
    .execute()
}

export const down = async (_db: Kysely<any>): Promise<void> => {}
