## Database Migrations

We use Sqlite for our database. Most of the attributes are stored inside an `data` column as a JSON object. This allows us to easily add new attributes without having to modify the database schema.

However, this also means that we need to migrate the data when we change the structure of the JSON object.

There is a Zod schema for each version of the JSON object.

## Steps

1. Run `nub run api migration:add`
2. Edit the migrate.ts file:
   - run up function to migrate the sqlite-schema to the new version
   - migrate data-prop data to the new version
