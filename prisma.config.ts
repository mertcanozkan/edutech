import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Read leniently so `npm install` (which runs `prisma generate`) works on a
    // fresh clone before .env exists. Commands that need the database will
    // report a missing URL themselves; `npm run setup` creates .env first.
    url: process.env.DATABASE_URL ?? "",
  },
});
