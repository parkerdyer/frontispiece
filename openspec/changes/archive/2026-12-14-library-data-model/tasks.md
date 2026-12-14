# Tasks

## Agents

- `developer`: Build. Tasks 1.1-3.2. Its description covers building and fixing changes in this repo, including the Prisma schema, migration and tests.
- `reviewer`: Review. The review step's base reviewer.

## 1. Try it and look

- [x] 1.1 Start the local database (`npx prisma dev` in `backend/`) and verify `npx prisma migrate status` reaches it and reports `init` applied. If it can't be started, stop and report rather than hand-writing SQL.
- [x] 1.2 Rewrite `backend/prisma/schema.prisma` per design.md: keep `User` (add timestamps), remove `Post`, add `Book`, `Author`, `BookAuthor`, `LibraryEntry`, `Shelf` and `ShelfEntry` with the composite ownership FKs and delete actions. Verify that `npx prisma validate` passes.
- [x] 1.3 Generate and apply the migration with `npx prisma migrate dev --name library_data_model`. Verify the new folder under `prisma/migrations/` drops `Post`, creates the six tables, and `migrate status` is up to date.
- [x] 1.4 Insert a small sample (one user, a two-author book, a library entry on two shelves) with a throwaway script or Prisma Studio. Show the rows, and show that placing the entry on another user's shelf fails. Remove the sample afterwards.

## 2. Prove the rules

- [x] 2.1 Add `backend/test/library-schema.e2e-spec.ts`, a database-backed Jest suite with one test per scenario in `specs/book-catalog/spec.md` and `specs/personal-library/spec.md`, cleaning up its rows. Verify that `npm run test:e2e -w backend` passes with the database running.
- [x] 2.2 Verify that `npm run build -w backend`, `npm test -w backend` and `npm run lint -w backend` pass, the last with no remaining errors.
- [x] 2.3 Isolate the e2e suite in its own Postgres schema (`test`) on the direct URL: migrate it before the suite runs (e.g. a Jest globalSetup running `prisma migrate deploy` against it) and point the suite's client at it. Verify that `npm run test:e2e -w backend` passes and that rows inserted in the dev database's `public` schema survive a test run.

## 3. Docs

- [x] 3.1 Update AGENTS.md: describe the data model in one or two lines, and note that `test:e2e` needs the local database (`npx prisma dev`) running. Verify the commands it names run as written.
- [x] 3.2 Note the ISBN-normalization follow-up for the future API change in `backend/README.md` or a TODO in the schema. Verify it is present.
