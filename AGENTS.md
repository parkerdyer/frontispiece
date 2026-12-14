# frontispiece

An app people use as a virtual library.

## Layout

- npm workspaces: `backend` and `frontend`, declared in the root `package.json`. Install from the root with `npm install`.
- `backend/`: a NestJS app in TypeScript. Source is in `backend/src/` (`main.ts`, `app.module.ts`, `app.controller.ts`, `app.service.ts`), with unit specs (`*.spec.ts`) beside the code. End-to-end tests are in `backend/test/`.
- `frontend/`: a placeholder workspace with no code or scripts yet.
- Data model (`backend/prisma/schema.prisma`, Prisma + Postgres): a shared `Book`/`Author` catalog; per-user `LibraryEntry` and `Shelf`. Shelf ownership is enforced by composite foreign keys in the database, not in code.
- Prettier settings are in `.prettierrc`; ESLint settings are in `backend/eslint.config.mjs`.

## Commands (backend)

Run these from the repo root.

- `npm run build -w backend`: compiles the backend with `nest build`. Run it to check the code compiles.
- `npm test -w backend`: runs the Jest unit tests. Run it before you push.
- `npm run test:e2e -w backend`: runs the end-to-end tests in `backend/test/` as two Jest projects. The `app` project (`app.e2e-spec.ts`) needs no database. The `db` project (`library-schema.e2e-spec.ts`) needs `npx prisma dev` running (from `backend/`) and `DIRECT_DATABASE_URL` (plain `postgres://`) in `backend/.env`; without them it fails with a clear message. It recreates and migrates its own `test` schema, so dev data in `public` is untouched. Run it when you change routes, wiring or the schema.
- `npx prisma migrate dev --name <name>` (from `backend/`, with `prisma dev` running): generates and applies a migration after a schema change. `npx prisma migrate status` shows what is applied.
- `npm run start:dev -w backend`: starts the backend in watch mode for local development.
- `npm run lint -w backend`: runs ESLint and fixes what it can, so it edits files.
- `npm run format -w backend`: rewrites `src` and `test` files with Prettier.
