import { prisma } from "@/lib/prisma";

export const hasTestDb = Boolean(process.env.DATABASE_URL_TEST);

/**
 * Empties every table in the TEST database and restarts the student-number
 * sequence at 400000. Guarded so it can never run against another database.
 */
export async function resetDatabase() {
  const url = process.env.DATABASE_URL ?? "";
  if (!process.env.DATABASE_URL_TEST || url !== process.env.DATABASE_URL_TEST || !new URL(url).pathname.endsWith("_test")) {
    throw new Error("resetDatabase() may only run against the dedicated *_test database.");
  }
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  const list = tables.map((t) => `"public"."${t.tablename}"`).join(", ");
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${list} RESTART IDENTITY CASCADE`);
}

let counter = 0;
export function uniqueEmail(prefix = "student") {
  counter += 1;
  return `${prefix}.${Date.now()}.${counter}@example.test`;
}

export function studentInput(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    email: uniqueEmail(),
    title: undefined,
    firstName: "Test",
    lastName: "Student",
    dateOfBirth: new Date("2000-01-15T00:00:00.000Z"),
    phone: "07700 900982",
    addressLine1: "1 Test Street",
    addressLine2: undefined,
    city: "London",
    county: undefined,
    postcode: "SW1A 1AA",
    country: "United Kingdom" as const,
    marketingOptIn: false,
    ...overrides,
  };
}

export async function createCourse(opts: { slug: string; isFree?: boolean; isPublished?: boolean }) {
  const category = await prisma.category.upsert({
    where: { slug: "test-category" },
    create: { slug: "test-category", name: "Test category", description: "For tests" },
    update: {},
  });
  return prisma.course.create({
    data: {
      slug: opts.slug,
      title: opts.slug,
      subtitle: "Subtitle",
      description: "Description",
      instructorName: "Instructor",
      categoryId: category.id,
      isFree: opts.isFree ?? false,
      isPublished: opts.isPublished ?? true,
    },
  });
}
