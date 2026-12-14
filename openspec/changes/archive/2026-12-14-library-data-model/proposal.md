# Proposal

## Why

**Rigor:** orchestrated. **Oversight:** checkpoint. **Delivery:** local.
**Branch:** `library-data-model`.
The user commits; the work is left uncommitted on the branch.

Frontispiece is a personal catalog: each user records the books they have, written up once as shared records. The database still holds Prisma's example `User`/`Post` schema, so no library feature can be built until the core data model exists. Every later endpoint and screen will depend on it, so it comes first.

## What Changes

- Keep `User` as the account model, and add timestamps.
- **BREAKING**: remove the example `Post` model and its table. A new migration drops it, and any rows in it are lost.
- Add `Book`: shared bibliographic records entered by hand, with optional ISBN-13 (unique when present) and cover URL fields so a lookup service can fill them later.
- Add `Author` and an ordered many-to-many link between books and authors.
- Add `LibraryEntry`: a user's copy of a book in their personal library, at most one per user and book.
- Add `Shelf`: a collection of a user's library entries with a name the user chooses (unique per user). An entry can be on many shelves, and a shelf can only hold its owner's entries.
- Add a forward-only migration on top of the existing `init` migration. History is not reset.

Out of scope: reading status, ratings and reviews, tags and genres, external book lookup, API endpoints, and wiring `PrismaService` into the app.

## Capabilities

### New Capabilities

- `book-catalog`: shared book and author records: required and optional book fields, ISBN uniqueness, and ordered authorship.
- `personal-library`: what each user owns and how they organize it: library entries and shelves, their uniqueness rules, ownership, and what happens on deletion.

### Modified Capabilities

None. There are no existing specs.

## Impact

- `backend/prisma/schema.prisma`: models rewritten.
- `backend/prisma/migrations/`: one new migration.
- `backend/src/generated/prisma`: regenerated client (gitignored).
- `backend/test/`: a new database-backed test of the schema rules. It needs the local Postgres (`prisma dev`) running.
- No API or runtime behavior changes yet: nothing in `src/` queries the database today.
