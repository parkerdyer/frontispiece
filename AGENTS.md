# frontispiece

An app people use as a virtual library.

## Layout

- npm workspaces: `backend` and `frontend`, declared in the root `package.json`. Install from the root with `npm install`.
- `backend/`: a NestJS app in TypeScript. Source is in `backend/src/` (`main.ts`, `app.module.ts`, `app.controller.ts`, `app.service.ts`), with unit specs (`*.spec.ts`) beside the code. End-to-end tests are in `backend/test/`.
- `frontend/`: a placeholder workspace with no code or scripts yet.
- Prettier settings are in `.prettierrc`; ESLint settings are in `backend/eslint.config.mjs`.

## Commands (backend)

Run these from the repo root.

- `npm run build -w backend`: compiles the backend with `nest build`. Run it to check the code compiles.
- `npm test -w backend`: runs the Jest unit tests.
- `npm run test:e2e -w backend`: runs the end-to-end tests in `backend/test/`. Run it when you change routes or wiring.
- `npm run start:dev -w backend`: starts the backend in watch mode for local development.
- `npm run lint -w backend`: runs ESLint and fixes what it can, so it edits files.
- `npm run lint:check -w backend`: runs ESLint without `--fix`, so it edits nothing. This is what CI runs.
- `npm run format -w backend`: rewrites `src` and `test` files with Prettier.

Before you push, run `npm run build -w backend`, `npm run lint:check -w backend` and `npm test -w backend`. That is what CI checks, minus the e2e tests, which need a database.

## CI

- `.github/workflows/pr-tests.yml` (check name `pr-tests`) runs on every pull request (opened, new commits, reopened): Prisma generate, build, `lint:check`, unit tests, then e2e against a Postgres 17 service. It has a 10-minute limit.
- Run it locally with Docker running: `act pull_request -W .github/workflows/pr-tests.yml`. The full run takes about 7 minutes.

Team process: see docs/process.md (sections per concern; recorded via chassis).
