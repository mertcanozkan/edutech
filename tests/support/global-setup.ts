import "dotenv/config";
import { execSync } from "node:child_process";

/**
 * Before the integration suite: apply all migrations (including the
 * student-number sequence and CHECK constraint) to the TEST database.
 * Each test then empties the tables itself (see tests/support/db.ts).
 * Skipped when no DATABASE_URL_TEST is configured.
 */
export default function setup() {
  const url = process.env.DATABASE_URL_TEST;
  if (!url) {
    console.warn("DATABASE_URL_TEST not set — integration tests will be skipped.");
    return;
  }
  assertTestDatabase(url);
  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: url },
  });
}

/** Refuse to touch anything that isn't clearly a dedicated test database. */
export function assertTestDatabase(url: string) {
  const name = new URL(url).pathname.replace(/^\//, "");
  if (!name.endsWith("_test")) {
    throw new Error(`Refusing to run integration tests against "${name}": the database name must end with "_test".`);
  }
  if (url === process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL_TEST must point to a different database from DATABASE_URL.");
  }
}
