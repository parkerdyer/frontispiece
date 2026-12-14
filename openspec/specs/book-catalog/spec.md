# book-catalog Specification

## Purpose

Holds the shared bibliographic records (books and their authors) that every user's personal library points to, so a book is described once, not once per user.

## Requirements

### Requirement: Book records
The system SHALL store a book with a required title and these optional fields: subtitle, description, publisher, publication year, page count, ISBN-13 and cover image URL. Each book SHALL have a stable identifier and record when it was created and last updated.

#### Scenario: Book with only a title
- **WHEN** a book is created with a title and no other fields
- **THEN** the book is stored, and every optional field is empty

#### Scenario: Book without a title
- **WHEN** a book is created with no title
- **THEN** the system rejects it and stores nothing

### Requirement: ISBN uniqueness
The system SHALL allow at most one book per ISBN-13. Books with no ISBN SHALL NOT conflict with each other.

#### Scenario: Duplicate ISBN
- **GIVEN** a book with ISBN `9780141439518` exists
- **WHEN** another book is created with ISBN `9780141439518`
- **THEN** the system rejects the second book

#### Scenario: Several books without ISBNs
- **WHEN** two books are created with no ISBN
- **THEN** both are stored

### Requirement: Author records
The system SHALL store an author with a required name. Author names SHALL NOT have to be unique, because different people can share a name.

#### Scenario: Two authors with the same name
- **WHEN** two authors are created with the name `John Smith`
- **THEN** both are stored as separate authors

### Requirement: Ordered authorship
The system SHALL link books and authors many-to-many, keeping each author's position in the book's author list. A book SHALL NOT list the same author twice.

#### Scenario: Co-authored book keeps author order
- **GIVEN** a book linked to author A at position 1 and author B at position 2
- **WHEN** the book's authors are read in position order
- **THEN** they come back as A, then B

#### Scenario: Same author added twice
- **GIVEN** author A is linked to a book
- **WHEN** author A is linked to that book again
- **THEN** the system rejects the duplicate link

#### Scenario: Deleting an author
- **GIVEN** an author linked to a book
- **WHEN** the author is deleted
- **THEN** the link is removed and the book remains

### Requirement: Books in use are protected from deletion
The system SHALL refuse to delete a book while any user's library contains it.

#### Scenario: Deleting a book someone owns
- **GIVEN** a book in at least one user's library
- **WHEN** the book is deleted
- **THEN** the system rejects the deletion and the book and library entries remain

#### Scenario: Deleting an unowned book
- **GIVEN** a book in no user's library
- **WHEN** the book is deleted
- **THEN** the book and its author links are removed
