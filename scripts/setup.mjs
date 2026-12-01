#!/usr/bin/env node
/**
 * One-command local setup:  npm run setup
 *
 *  1. creates .env from .env.example (never overwrites an existing .env)
 *  2. checks the PostgreSQL database is reachable
 *  3. applies migrations (`prisma migrate deploy` — never resets data)
 *  4. seeds the demo catalogue and accounts (idempotent)
 *
 * Works the same on Windows, macOS and Linux.
 */
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const bold = (s) => `\x1b[1m${s}\x1b[0m`;
const green = (s) => `\x1b[32m${s}\x1b[0m`;
const yellow = (s) => `\x1b[33m${s}\x1b[0m`;
const red = (s) => `\x1b[31m${s}\x1b[0m`;
const step = (n, msg) => console.log(`\n${bold(`[${n}/4]`)} ${msg}`);

function fail(message) {
  console.error(`\n${red("✖ Setup stopped:")} ${message}\n`);
  process.exit(1);
}

function run(command) {
  const result = spawnSync(command, { stdio: "inherit", shell: true, env: process.env });
  if (result.status !== 0) fail(`"${command}" failed — see the output above.`);
}

// ── 1. Environment file ──────────────────────────────────────
step(1, "Environment file");
if (existsSync(".env")) {
  console.log("   .env already exists — leaving it unchanged.");
} else {
  copyFileSync(".env.example", ".env");
  console.log(green("   Created .env from .env.example."));
}
const dotenv = await import("dotenv");
dotenv.config({ path: path.join(root, ".env") });

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) fail("DATABASE_URL is missing from .env.");

// ── 2. Database connection ───────────────────────────────────
step(2, "Database connection");
const safeUrl = (() => {
  try {
    const u = new URL(databaseUrl);
    return `${u.hostname}:${u.port || 5432}${u.pathname}`;
  } catch {
    return "(invalid DATABASE_URL)";
  }
})();

const { default: pg } = await import("pg");
const client = new pg.Client({ connectionString: databaseUrl, connectionTimeoutMillis: 5000 });
try {
  await client.connect();
  await client.query("SELECT 1");
  console.log(green(`   Connected to ${safeUrl}.`));
} catch (error) {
  const code = error?.code ? ` (${error.code})` : "";
  fail(
    `can't connect to PostgreSQL at ${safeUrl}${code}.\n\n` +
      `   ${bold("Using Docker?")}  Start Docker Desktop, then run:  ${bold("npm run db:up")}\n` +
      `   ${bold("Using a local PostgreSQL?")}  Make sure it's running and you've created the\n` +
      `   "edutech" user and database (see "Option B" in README.md).\n` +
      `   Then run ${bold("npm run setup")} again.`,
  );
} finally {
  await client.end().catch(() => {});
}

// ── 3. Migrations ────────────────────────────────────────────
step(3, "Applying database migrations");
run("npx prisma migrate deploy");

// ── 4. Demo data ─────────────────────────────────────────────
step(4, "Seeding demo courses and accounts");
run("npx prisma db seed");

const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@edutech.local";
const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe-Admin-2026!";
const demoPassword = process.env.SEED_DEMO_PASSWORD ?? "Student-Demo-2026!";

console.log(`
${green(bold("✔ EduTech is ready."))}

   Start the site:   ${bold("npm run dev")}
   Then open:        ${bold("http://localhost:3000")}

   Demo accounts
   ─────────────────────────────────────────────────────────
   Admin             ${adminEmail}   ${adminPassword}
   Free student      free@edutech.local      ${demoPassword}
   Premium student   premium@edutech.local   ${demoPassword}

   ${yellow("Tip:")} or click "Start free" to register and get your own student number.
`);
