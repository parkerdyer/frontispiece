// Jest globalSetup for the e2e suite: recreate the `test` Postgres schema on
// DIRECT_DATABASE_URL and run `prisma migrate deploy` against it, so the suite
// never touches dev data in `public`.
require('dotenv/config');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { Client } = require('pg');

module.exports = async () => {
  const direct = process.env.DIRECT_DATABASE_URL;
  if (!direct) {
    throw new Error(
      'DIRECT_DATABASE_URL is not set. Add the plain postgres:// URL of the running `prisma dev` database to backend/.env.',
    );
  }
  const client = new Client({ connectionString: direct });
  await client.connect();
  try {
    await client.query('DROP SCHEMA IF EXISTS "test" CASCADE');
    await client.query('CREATE SCHEMA "test"');
  } finally {
    await client.end();
  }

  const url = new URL(direct);
  url.searchParams.set('schema', 'test');
  // prisma.config.ts reads DATABASE_URL; dotenv does not override an env var
  // that is already set, so this points migrate deploy at the test schema.
  execFileSync('npx', ['prisma', 'migrate', 'deploy'], {
    cwd: path.resolve(__dirname, '..'),
    env: { ...process.env, DATABASE_URL: url.toString() },
    stdio: 'inherit',
  });
};
