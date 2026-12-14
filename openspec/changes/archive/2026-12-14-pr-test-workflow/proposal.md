# Proposal

## Why

**Rigor:** orchestrated. **Oversight:** checkpoint. **Delivery:** local.
**Branch:** `ci-pr-tests`.
The user commits; the work is left uncommitted on the branch.

The project's recorded CI practice (`docs/process.md`) says every PR runs build, lint, unit and database tests on GitHub Actions and merges only when they pass. The repo has no CI, so today nothing checks a PR before it merges. The database-backed tests in the open `library-data-model` PR need a running Postgres too, so CI must provide one.

## What Changes

- Add a GitHub Actions workflow that runs on every pull request (opened, new commits pushed, reopened). It installs dependencies, generates the Prisma client, then runs the backend build, a non-fixing lint check, the unit tests, and the e2e suite, with a Postgres service container available to it.
- Add a `lint:check` script to `backend/package.json`. ESLint runs without `--fix` (the existing `lint` script rewrites files), so CI fails on lint errors rather than silently fixing them.
- Document the workflow in AGENTS.md, including how to run it locally with `act`.
- Making the check required for merging into `main` is a GitHub repository setting, not a file. It is out of this change: the user applies it once, by hand, if they choose.

Out of scope: deploy or release pipelines, security scans, scheduled jobs, the frontend (no code yet), and coverage thresholds.

## Capabilities

### New Capabilities

- `pr-checks`: the automated checks every pull request gets: which checks run, when, against what environment, and how a failure surfaces.

### Modified Capabilities

None.

## Impact

- New: `.github/workflows/pr-tests.yml`.
- `backend/package.json`: new `lint:check` script.
- `AGENTS.md`: a CI entry.
- No application code changes. This branch is based on `main`, where the e2e suite has only the app test. The database suite and its setup (`backend/test/global-setup.js`) arrive with the separate `library-data-model` PR. The workflow already provides Postgres and `DIRECT_DATABASE_URL`, so the database tests run in CI as soon as that PR merges, with no workflow change.
