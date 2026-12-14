# personal-library Specification

## Purpose

Records which books each user has in their personal library and how they organize those books into shelves they name themselves. It is the per-user layer on top of the shared book catalog.

## Requirements

### Requirement: User accounts
The system SHALL store a user with a unique email address, an optional display name, and when the account was created and last updated.

#### Scenario: Duplicate email
- **GIVEN** a user with email `reader@example.com` exists
- **WHEN** another user is created with email `reader@example.com`
- **THEN** the system rejects the second user

### Requirement: Library entries
The system SHALL record that a user has a book as a library entry linking one user to one book, with when it was added and optional free-text notes. A user SHALL have at most one entry per book.

#### Scenario: Adding a book to a library
- **WHEN** a user adds a catalog book to their library
- **THEN** an entry linking that user and book is stored with its added time

#### Scenario: Adding the same book twice
- **GIVEN** a user's library contains a book
- **WHEN** the same user adds that book again
- **THEN** the system rejects the duplicate entry

#### Scenario: Two users own the same book
- **WHEN** two different users each add the same catalog book
- **THEN** both entries are stored and point to the one shared book

### Requirement: Shelves
The system SHALL let a user create shelves with a required name and an optional description. Shelf names SHALL be unique per user, but different users MAY use the same name.

#### Scenario: Duplicate shelf name for one user
- **GIVEN** a user has a shelf named `Favorites`
- **WHEN** the same user creates another shelf named `Favorites`
- **THEN** the system rejects it

#### Scenario: Same shelf name for different users
- **WHEN** two users each create a shelf named `Favorites`
- **THEN** both shelves are stored

### Requirement: Shelving library entries
The system SHALL let a library entry be placed on any number of its owner's shelves, and a shelf hold any number of entries, recording when each was shelved. An entry SHALL appear on a given shelf at most once.

#### Scenario: Entry on several shelves
- **WHEN** a user places one library entry on two of their shelves
- **THEN** the entry is listed on both shelves

#### Scenario: Shelving an entry twice
- **GIVEN** an entry is on a shelf
- **WHEN** the same entry is placed on that shelf again
- **THEN** the system rejects the duplicate

### Requirement: Shelves hold only their owner's entries
The system SHALL refuse to place a library entry on a shelf owned by a different user.

#### Scenario: Shelving another user's entry
- **GIVEN** user A owns a shelf and user B owns a library entry
- **WHEN** B's entry is placed on A's shelf
- **THEN** the system rejects it

### Requirement: Deletion cascades within a user's library
Deleting a user SHALL delete their library entries, shelves and shelf placements but not catalog books. Deleting an entry or a shelf SHALL remove its placements only.

#### Scenario: Deleting a user
- **GIVEN** a user with entries on shelves
- **WHEN** the user is deleted
- **THEN** their entries, shelves and placements are removed, and the books remain in the catalog

#### Scenario: Removing a book from a library
- **GIVEN** an entry on two shelves
- **WHEN** the entry is deleted
- **THEN** it is removed from both shelves, and the shelves remain

#### Scenario: Deleting a shelf
- **GIVEN** a shelf holding entries
- **WHEN** the shelf is deleted
- **THEN** the entries remain in the user's library
