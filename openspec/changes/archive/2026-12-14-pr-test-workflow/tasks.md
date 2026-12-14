# Tasks

## Agents

- `developer`: Build. Tasks 1.1-3.1. Its description covers building and changing files in this repo, including CI config and package scripts.
- `reviewer`: Review. The review step's base reviewer.

## 1. Try it and look

- [x] 1.1 Add a `lint:check` script to `backend/package.json` (ESLint without `--fix`). Verify that `npm run lint:check -w backend` exits 0 and `git status` shows no rewritten files.
- [x] 1.2 Add `.github/workflows/pr-tests.yml` per design.md: the triggers, one job, a `postgres:17` service with a health check, Node 26 with npm cache, `npm ci`, `prisma generate`, build, `lint:check`, unit, e2e, concurrency and `permissions: contents: read`. Verify that `actionlint` (or `act -n`) parses it with no errors.
- [x] 1.3 With Docker running, run `act pull_request -W .github/workflows/pr-tests.yml` on this branch, and show that every step passes. On `main`, e2e runs only the app test.
- [x] 1.4 In a scratch git worktree outside the repo, merge `library-data-model` into a copy of this branch (never pushed, deleted afterwards). Run the same `act` command there, and show that the db-project tests pass against the service Postgres.

## 2. Prove it catches failures

- [x] 2.1 In a scratch change that is never committed, add a failing unit assertion and run `act`. Show that the job fails at the unit-test step and the log names the test. Revert, and confirm with `git status` that the tree is clean of the break.
- [x] 2.2 Same for a backend ESLint error. Show that the job fails at `lint:check` and no file was rewritten. Revert.

## 3. Docs

- [x] 3.1 Update AGENTS.md: a CI line naming the workflow, what it runs, and how to run it locally (`act pull_request`, with Docker running). Verify that the command runs as written.
