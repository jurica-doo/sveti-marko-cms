# Migrations

Payload owns this folder. `index.ts` is generated — don't hand-edit it.

## How this started (18 Dec 2026)

The schema was originally created by Payload's **dev push mode**, which syncs the database to the config
automatically and leaves no migration history. Payload does not push in production, so without migrations
any future schema change would simply never reach the live database.

`20261218_134349_initial` is a **baseline**. It was generated from the config, verified against the live
database (63 tables, 423 columns, exact match in both directions), and then **marked as already applied**
rather than run — the tables it creates already existed. Concretely:

```sql
INSERT INTO payload.payload_migrations (name, batch) VALUES ('20261218_134349_initial', 1);
DELETE FROM payload.payload_migrations WHERE name = 'dev' AND batch = -1;
```

That second line matters. The `dev` / batch `-1` row is Payload's marker for "this database was built by
push mode". While it is present, `payload migrate` stops and asks an interactive question — *"data loss will
occur, proceed?"* — and exits if it isn't answered. On a Vercel build there is nobody to answer, so the
deploy would never migrate. Do not reintroduce that row.

**Never run `20261218_134349_initial` against the production database.** Its `up()` is plain
`CREATE TABLE` with no `IF NOT EXISTS`, so it would fail on the first table. It exists to give later
migrations a starting point, and to rebuild the schema from nothing on a fresh database.

## Day to day

Change a collection, global or field, then:

```bash
npm run payload migrate:create <short_name>   # writes the .ts migration + .json snapshot
```

Read the generated SQL before committing it — drizzle infers intent from a schema diff, and a renamed field
looks exactly like a drop plus an add. Commit the `.ts` and the `.json` together: the snapshot is what the
next migration diffs against, so leaving it out makes the following migration wrong.

Migrations run automatically on deploy — `package.json`'s `build` script is
`payload migrate && next build`, so a failed migration fails the build instead of shipping code against a
schema that never changed.

## Caution: local and production share one database

There is a single Supabase database behind both. A local `npm run build` therefore migrates production, and
so does `npm run dev` in push mode, which can silently alter the live schema and put the `dev` marker back.
For schema work, point `DATABASE_URL` at a scratch database first.

## Useful commands

```bash
npm run payload migrate:status   # what has run
npm run payload migrate          # apply pending (no-op when there are none)
npm run payload migrate:down     # roll back the last batch
```

`migrate:fresh` and `migrate:reset` drop data. Don't aim them at production.
