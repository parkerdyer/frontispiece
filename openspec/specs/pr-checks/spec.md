# pr-checks Specification

## Purpose

Defines the automated checks every pull request gets before it can merge, so a change is known to build, lint cleanly and pass every backend test, with a real database available to tests that need one, without anyone running them by hand.

## Requirements

### Requirement: Checks run on every pull request
The repository SHALL run its PR checks automatically when a pull request is opened, when new commits are pushed to it, and when it is reopened, whatever its target branch.

#### Scenario: PR opened
- **WHEN** a pull request is opened
- **THEN** the PR checks start without anyone triggering them

#### Scenario: New commits on an open PR
- **GIVEN** an open pull request whose checks have run
- **WHEN** a new commit is pushed to its branch
- **THEN** the checks run again against the new commit

### Requirement: Checks cover build, lint, unit and database tests
The PR checks SHALL build the backend, lint it without modifying files, run the unit tests, and run the whole end-to-end suite with a real Postgres database available to it.

#### Scenario: All checks pass
- **GIVEN** a pull request whose code builds, lints cleanly and passes every backend test
- **WHEN** the checks run
- **THEN** the PR shows a passing check

#### Scenario: A test fails
- **GIVEN** a pull request that breaks a unit or end-to-end test
- **WHEN** the checks run
- **THEN** the PR shows a failing check, and its log names the failing test

#### Scenario: Lint error
- **GIVEN** a pull request with an ESLint error in the backend
- **WHEN** the checks run
- **THEN** the PR shows a failing check, and no file is rewritten to hide the error

### Requirement: Checks need no secrets or local services
The PR checks SHALL provide their own database and configuration, and SHALL NOT depend on repository secrets, so they also run for pull requests from forks.

#### Scenario: Fresh runner
- **WHEN** the checks run on a fresh GitHub-hosted runner with no repository secrets configured
- **THEN** a Postgres database that the job itself provides is reachable by the end-to-end suite through `DIRECT_DATABASE_URL` and `DATABASE_URL`

### Requirement: Superseded runs are cancelled
When new commits arrive on a pull request while its checks are still running, the system SHALL cancel the older run.

#### Scenario: Two quick pushes
- **GIVEN** checks running for a PR's previous commit
- **WHEN** a new commit is pushed to that PR
- **THEN** the older run is cancelled and only the newest commit's run completes
