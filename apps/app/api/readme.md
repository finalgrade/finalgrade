
## schema has changed?

pnpm db:migrate    → neue .drizzle/0001_xxx.sql + Dev-DB aktuell
pnpm db:snapshot   → test-snapshots/before-0001_xxx.sql
# Test-Case in migrations.test.ts ergänzen
pnpm test