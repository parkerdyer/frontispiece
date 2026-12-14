import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

// Database-backed suite: needs the local database running (`npx prisma dev`)
// and DIRECT_DATABASE_URL (a plain postgres:// URL) in backend/.env. It runs in
// its own `test` schema, created and migrated by global-setup.js.
const connectionString = process.env.DIRECT_DATABASE_URL;
if (!connectionString) {
  throw new Error(
    'DIRECT_DATABASE_URL is not set. Add the plain postgres:// URL of the running `prisma dev` database to backend/.env.',
  );
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }, { schema: 'test' }),
});

async function clean() {
  await prisma.shelfEntry.deleteMany();
  await prisma.libraryEntry.deleteMany();
  await prisma.shelf.deleteMany();
  await prisma.bookAuthor.deleteMany();
  await prisma.book.deleteMany();
  await prisma.author.deleteMany();
  await prisma.user.deleteMany();
}

const makeUser = (email = 'reader@example.com') =>
  prisma.user.create({ data: { email } });
const makeBook = (title = 'A Book', isbn13?: string) =>
  prisma.book.create({ data: { title, isbn13 } });

describe('Library schema (e2e)', () => {
  beforeAll(async () => {
    await prisma.$connect();
  });
  beforeEach(clean);
  afterEach(clean);
  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('book-catalog', () => {
    it('Book with only a title', async () => {
      const book = await prisma.book.create({ data: { title: 'Emma' } });
      const found = await prisma.book.findUniqueOrThrow({
        where: { id: book.id },
      });
      expect(found.title).toBe('Emma');
      expect(found.subtitle).toBeNull();
      expect(found.description).toBeNull();
      expect(found.publisher).toBeNull();
      expect(found.publicationYear).toBeNull();
      expect(found.pageCount).toBeNull();
      expect(found.isbn13).toBeNull();
      expect(found.coverUrl).toBeNull();
    });

    it('Book without a title', async () => {
      await expect(
        prisma.book.create({ data: {} as { title: string } }),
      ).rejects.toThrow();
      expect(await prisma.book.count()).toBe(0);
    });

    it('Duplicate ISBN', async () => {
      await makeBook('First', '9780141439518');
      await expect(makeBook('Second', '9780141439518')).rejects.toThrow();
      expect(await prisma.book.count()).toBe(1);
    });

    it('Several books without ISBNs', async () => {
      await makeBook('One');
      await makeBook('Two');
      expect(await prisma.book.count()).toBe(2);
    });

    it('Two authors with the same name', async () => {
      await prisma.author.create({ data: { name: 'John Smith' } });
      await prisma.author.create({ data: { name: 'John Smith' } });
      expect(await prisma.author.count({ where: { name: 'John Smith' } })).toBe(
        2,
      );
    });

    it('Co-authored book keeps author order', async () => {
      const book = await makeBook();
      const a = await prisma.author.create({ data: { name: 'A' } });
      const b = await prisma.author.create({ data: { name: 'B' } });
      // Insert out of order so position, not insertion order, decides.
      await prisma.bookAuthor.create({
        data: { bookId: book.id, authorId: b.id, position: 2 },
      });
      await prisma.bookAuthor.create({
        data: { bookId: book.id, authorId: a.id, position: 1 },
      });
      const links = await prisma.bookAuthor.findMany({
        where: { bookId: book.id },
        orderBy: { position: 'asc' },
        include: { author: true },
      });
      expect(links.map((l) => l.author.name)).toEqual(['A', 'B']);
    });

    it('Same author added twice', async () => {
      const book = await makeBook();
      const a = await prisma.author.create({ data: { name: 'A' } });
      await prisma.bookAuthor.create({
        data: { bookId: book.id, authorId: a.id, position: 1 },
      });
      await expect(
        prisma.bookAuthor.create({
          data: { bookId: book.id, authorId: a.id, position: 2 },
        }),
      ).rejects.toThrow();
      expect(await prisma.bookAuthor.count()).toBe(1);
    });

    it('Two authors of one book at the same position are rejected', async () => {
      const book = await makeBook();
      const a = await prisma.author.create({ data: { name: 'A' } });
      const b = await prisma.author.create({ data: { name: 'B' } });
      await prisma.bookAuthor.create({
        data: { bookId: book.id, authorId: a.id, position: 1 },
      });
      await expect(
        prisma.bookAuthor.create({
          data: { bookId: book.id, authorId: b.id, position: 1 },
        }),
      ).rejects.toThrow();
      expect(await prisma.bookAuthor.count()).toBe(1);
    });

    it('Deleting an author', async () => {
      const book = await makeBook();
      const a = await prisma.author.create({ data: { name: 'A' } });
      await prisma.bookAuthor.create({
        data: { bookId: book.id, authorId: a.id, position: 1 },
      });
      await prisma.author.delete({ where: { id: a.id } });
      expect(await prisma.bookAuthor.count()).toBe(0);
      expect(await prisma.book.count({ where: { id: book.id } })).toBe(1);
    });

    it('Deleting a book someone owns', async () => {
      const user = await makeUser();
      const book = await makeBook();
      await prisma.libraryEntry.create({
        data: { userId: user.id, bookId: book.id },
      });
      await expect(
        prisma.book.delete({ where: { id: book.id } }),
      ).rejects.toThrow();
      expect(await prisma.book.count({ where: { id: book.id } })).toBe(1);
      expect(await prisma.libraryEntry.count()).toBe(1);
    });

    it('Deleting an unowned book', async () => {
      const book = await makeBook();
      const a = await prisma.author.create({ data: { name: 'A' } });
      await prisma.bookAuthor.create({
        data: { bookId: book.id, authorId: a.id, position: 1 },
      });
      await prisma.book.delete({ where: { id: book.id } });
      expect(await prisma.book.count()).toBe(0);
      expect(await prisma.bookAuthor.count()).toBe(0);
    });
  });

  describe('personal-library', () => {
    it('Duplicate email', async () => {
      await makeUser('reader@example.com');
      await expect(makeUser('reader@example.com')).rejects.toThrow();
      expect(await prisma.user.count()).toBe(1);
    });

    it('Adding a book to a library', async () => {
      const user = await makeUser();
      const book = await makeBook();
      const entry = await prisma.libraryEntry.create({
        data: { userId: user.id, bookId: book.id },
      });
      expect(entry.userId).toBe(user.id);
      expect(entry.bookId).toBe(book.id);
      expect(entry.createdAt).toBeInstanceOf(Date);
    });

    it('Adding the same book twice', async () => {
      const user = await makeUser();
      const book = await makeBook();
      await prisma.libraryEntry.create({
        data: { userId: user.id, bookId: book.id },
      });
      await expect(
        prisma.libraryEntry.create({
          data: { userId: user.id, bookId: book.id },
        }),
      ).rejects.toThrow();
      expect(await prisma.libraryEntry.count()).toBe(1);
    });

    it('Two users own the same book', async () => {
      const u1 = await makeUser('a@example.com');
      const u2 = await makeUser('b@example.com');
      const book = await makeBook();
      await prisma.libraryEntry.create({
        data: { userId: u1.id, bookId: book.id },
      });
      await prisma.libraryEntry.create({
        data: { userId: u2.id, bookId: book.id },
      });
      const entries = await prisma.libraryEntry.findMany();
      expect(entries).toHaveLength(2);
      expect(entries.every((e) => e.bookId === book.id)).toBe(true);
      expect(await prisma.book.count()).toBe(1);
    });

    it('Duplicate shelf name for one user', async () => {
      const user = await makeUser();
      await prisma.shelf.create({
        data: { userId: user.id, name: 'Favorites' },
      });
      await expect(
        prisma.shelf.create({ data: { userId: user.id, name: 'Favorites' } }),
      ).rejects.toThrow();
      expect(await prisma.shelf.count()).toBe(1);
    });

    it('Same shelf name for different users', async () => {
      const u1 = await makeUser('a@example.com');
      const u2 = await makeUser('b@example.com');
      await prisma.shelf.create({ data: { userId: u1.id, name: 'Favorites' } });
      await prisma.shelf.create({ data: { userId: u2.id, name: 'Favorites' } });
      expect(await prisma.shelf.count()).toBe(2);
    });

    it('Entry on several shelves', async () => {
      const user = await makeUser();
      const book = await makeBook();
      const entry = await prisma.libraryEntry.create({
        data: { userId: user.id, bookId: book.id },
      });
      const s1 = await prisma.shelf.create({
        data: { userId: user.id, name: 'One' },
      });
      const s2 = await prisma.shelf.create({
        data: { userId: user.id, name: 'Two' },
      });
      for (const s of [s1, s2]) {
        await prisma.shelfEntry.create({
          data: { shelfId: s.id, entryId: entry.id, userId: user.id },
        });
      }
      for (const s of [s1, s2]) {
        const placed = await prisma.shelfEntry.findMany({
          where: { shelfId: s.id },
        });
        expect(placed.map((p) => p.entryId)).toEqual([entry.id]);
      }
    });

    it('Shelving an entry twice', async () => {
      const user = await makeUser();
      const book = await makeBook();
      const entry = await prisma.libraryEntry.create({
        data: { userId: user.id, bookId: book.id },
      });
      const shelf = await prisma.shelf.create({
        data: { userId: user.id, name: 'One' },
      });
      const data = { shelfId: shelf.id, entryId: entry.id, userId: user.id };
      await prisma.shelfEntry.create({ data });
      await expect(prisma.shelfEntry.create({ data })).rejects.toThrow();
      expect(await prisma.shelfEntry.count()).toBe(1);
    });

    it("Shelving another user's entry", async () => {
      const a = await makeUser('a@example.com');
      const b = await makeUser('b@example.com');
      const book = await makeBook();
      const shelfA = await prisma.shelf.create({
        data: { userId: a.id, name: 'Mine' },
      });
      const entryB = await prisma.libraryEntry.create({
        data: { userId: b.id, bookId: book.id },
      });
      // Try with either owner's id; the composite FKs reject both.
      for (const userId of [a.id, b.id]) {
        await expect(
          prisma.shelfEntry.create({
            data: { shelfId: shelfA.id, entryId: entryB.id, userId },
          }),
        ).rejects.toThrow();
      }
      expect(await prisma.shelfEntry.count()).toBe(0);
    });

    it('Deleting a user', async () => {
      const user = await makeUser();
      const book = await makeBook();
      const entry = await prisma.libraryEntry.create({
        data: { userId: user.id, bookId: book.id },
      });
      const shelf = await prisma.shelf.create({
        data: { userId: user.id, name: 'One' },
      });
      await prisma.shelfEntry.create({
        data: { shelfId: shelf.id, entryId: entry.id, userId: user.id },
      });
      await prisma.user.delete({ where: { id: user.id } });
      expect(await prisma.libraryEntry.count()).toBe(0);
      expect(await prisma.shelf.count()).toBe(0);
      expect(await prisma.shelfEntry.count()).toBe(0);
      expect(await prisma.book.count({ where: { id: book.id } })).toBe(1);
    });

    it('Removing a book from a library', async () => {
      const user = await makeUser();
      const book = await makeBook();
      const entry = await prisma.libraryEntry.create({
        data: { userId: user.id, bookId: book.id },
      });
      const s1 = await prisma.shelf.create({
        data: { userId: user.id, name: 'One' },
      });
      const s2 = await prisma.shelf.create({
        data: { userId: user.id, name: 'Two' },
      });
      for (const s of [s1, s2]) {
        await prisma.shelfEntry.create({
          data: { shelfId: s.id, entryId: entry.id, userId: user.id },
        });
      }
      await prisma.libraryEntry.delete({ where: { id: entry.id } });
      expect(await prisma.shelfEntry.count()).toBe(0);
      expect(await prisma.shelf.count()).toBe(2);
    });

    it('Deleting a shelf', async () => {
      const user = await makeUser();
      const book = await makeBook();
      const entry = await prisma.libraryEntry.create({
        data: { userId: user.id, bookId: book.id },
      });
      const shelf = await prisma.shelf.create({
        data: { userId: user.id, name: 'One' },
      });
      await prisma.shelfEntry.create({
        data: { shelfId: shelf.id, entryId: entry.id, userId: user.id },
      });
      await prisma.shelf.delete({ where: { id: shelf.id } });
      expect(await prisma.shelfEntry.count()).toBe(0);
      expect(await prisma.libraryEntry.count({ where: { id: entry.id } })).toBe(
        1,
      );
    });
  });
});
