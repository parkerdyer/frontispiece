# Design

## Context

- The backend is an npm workspace. The quality gate is `npm run build --workspace backend && npm test --workspace backend`.
- This branch is based on `main` (user's choice at sign-off). On `main`, the e2e config runs only `app.e2e-spec.ts`, with no database.
- The separate `library-data-model` PR adds the `db` Jest project. Its `test/global-setup.js` needs `DIRECT_DATABASE_URL` (a plain `postgres://` URL), recreates a `test` schema there, and runs `prisma migrate deploy` with `DATABASE_URL` overridden.
- The workflow must work on both: it provides Postgres and the env vars, so today's `main` and the merged result both pass.
- The generated Prisma client is gitignored, so CI must run `prisma generate`.
- The `lint` script runs `eslint --fix`.
- Local Node is v26. The repo is public on GitHub. `act` is installed locally, and Docker (Rancher Desktop) is available but not always running.

## Goals / Non-Goals

**Goals:** one workflow that enforces `docs/process.md` § CI, with nothing to configure in GitHub except an optional required-check rule.

**Non-Goals:**
- A test matrix across Node or Postgres versions.
- Caching beyond npm's.
- Separate jobs per check: one job keeps it under the practice's 10-minute budget and avoids installing four times.

## Decisions

**One job, sequential steps.** The steps are checkout, setup-node with npm cache, `npm ci`, `prisma generate`, build, `lint:check`, unit tests, then e2e. A failure stops at the step that failed, and the log names it. Alternative: parallel jobs, which are faster on paper but each repeats install and generate. The suite is small, so it isn't worth it yet.

**Triggers: `pull_request` with types `opened`, `synchronize` and `reopened`, for all target branches.** This is the spec's trigger set. Pushes to `main` aren't included: the practice is about PRs, and merged commits were already checked.

**Postgres as a job service container (`postgres:17`)** with a health check. The job's env sets `DIRECT_DATABASE_URL` and `DATABASE_URL` to `postgresql://postgres:postgres@localhost:5432/frontispiece`. These are throwaway credentials, so no secrets are needed and fork PRs work. On `main`, nothing reads them yet. Once `library-data-model` merges, its `global-setup.js` uses them as is, including its `test` schema isolation. Alternative: run `prisma dev` in CI. That's PGlite-based, slower to start, and less like the production Postgres.

**Node 26** via `actions/setup-node`, matching local development, where everything was verified. It's the current LTS.

**`lint:check` script** = `eslint "{src,apps,libs,test}/**/*.ts"` without `--fix`, so CI reports errors and never rewrites files. Warnings don't fail the run, which matches today's one pre-existing warning.

**ESLint ignores `src/generated/**`.** The Prisma client is generated fresh in CI and isn't Prettier-formatted, so linting it fails every run. Found in step 1's first local run; kept by the user.

**Local runs.** AGENTS.md gives the plain `act pull_request -W .github/workflows/pr-tests.yml` command only (user's choice). Machine-specific Docker options stay out of the repo.

**Concurrency:** `group: pr-tests-${{ github.event.pull_request.number }}` with `cancel-in-progress: true`.

**Least-privilege token:** `permissions: contents: read`.

**Required check.** "Merges only when they pass" needs a branch protection rule (or ruleset) on `main` that requires the `pr-tests` check. That's a repository setting, so it isn't in this diff. It isn't documented in the repo (user's choice: a one-time setting); applying it is the user's call.

**Local verification with `act`.** `act pull_request -W .github/workflows/pr-tests.yml` runs the workflow, including the service container, in Docker before anything is pushed. Failure detection is shown by running `act` against a temporary scratch break (one failing assertion and one lint error), then reverting the break.

## Risks / Trade-offs

- [`act` differs slightly from GitHub's runners] → Verification on GitHub happens when the PR is opened. That's a delivery step, after review.
- [On `main` the database part is idle until `library-data-model` merges] → Task 1.4 runs the workflow with `act` on a throwaway merge of both branches in a scratch worktree, which proves the db suite passes against the service Postgres before either PR merges. Whichever PR merges second runs the full suite in CI.
- [`library-data-model` brings `--experimental-vm-modules` on `test:e2e`] → It isn't on `main`, but it's exercised in task 1.4's merged run on Node 26. If a Node update breaks it, CI shows it first.
- [Both PRs edit `AGENTS.md`] → Whichever merges second likely needs a small conflict fix in its Commands list.
- [Concurrency cancellation can't be observed locally] → It's checked by reading the config, and seen on GitHub with two quick pushes to the PR.
