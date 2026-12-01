import "dotenv/config";
import { prisma } from "../src/lib/prisma";
import { hashPassword } from "../src/lib/auth/password";
import { slugify } from "../src/lib/utils";
import { CATALOGUE, type SeedCourse } from "./seed-data";

/**
 * Idempotent seed: categories/courses are upserted by slug (existing courses
 * keep their curriculum), and the admin and demo students are created once.
 */

function lessonMarkdown(course: SeedCourse, moduleTitle: string, lessonTitle: string, index: number): string {
  const intro = `In this lesson of **${course.title}** we look at *${lessonTitle.toLowerCase()}* — part of the “${moduleTitle}” module. By the end you'll be able to explain the core idea in your own words and apply it to a small, practical task.`;

  const sections = [
    intro,
    "## Key ideas",
    [
      `- Why ${lessonTitle.toLowerCase()} matters and where you'll meet it in real projects.`,
      "- The vocabulary professionals use, explained in plain English.",
      "- Common mistakes beginners make — and how to avoid them.",
      "- A quick checklist you can return to whenever you need it.",
    ].join("\n"),
  ];

  if (course.snippet && index % 2 === 0) {
    sections.push("## Example", "```" + course.snippet.lang + "\n" + course.snippet.code + "\n```");
  }

  sections.push(
    "## Try it yourself",
    `Spend 10–15 minutes putting this into practice. Write down one thing that surprised you and one question to explore next. If you're working through **${course.title}** with others, compare notes.`,
    "> **Tip:** Learning sticks when you explain it. Try teaching this lesson to a friend (or a rubber duck) in under two minutes.",
    "## Summary",
    `You've covered the essentials of ${lessonTitle.toLowerCase()}. Mark this lesson as complete when you're ready and move on to the next one.`,
  );
  return sections.join("\n\n");
}

async function seedCatalogue() {
  let sortOrder = 0;
  for (const cat of CATALOGUE) {
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      create: { slug: cat.slug, name: cat.name, description: cat.description, icon: cat.icon, sortOrder },
      update: { name: cat.name, description: cat.description, icon: cat.icon, sortOrder },
    });
    sortOrder += 10;

    for (const c of cat.courses) {
      const existing = await prisma.course.findUnique({ where: { slug: c.slug }, select: { id: true } });
      if (existing) continue;

      const description = [
        c.subtitle,
        `Taught by **${c.instructor}**, this ${c.level.toLowerCase()} course combines short, focused lessons with practical exercises so you build real skills — not just knowledge.`,
        "Work at your own pace on any device. Your progress is saved automatically, so you can pick up exactly where you left off.",
      ].join("\n\n");

      const course = await prisma.course.create({
        select: { id: true },
        data: {
          slug: c.slug,
          title: c.title,
          subtitle: c.subtitle,
          description,
          level: c.level,
          isFree: c.isFree ?? false,
          isFeatured: c.isFeatured ?? false,
          isPublished: true,
          instructorName: c.instructor,
          outcomes: c.outcomes,
          categoryId: category.id,
        },
      });

      for (const [mi, mod] of c.modules.entries()) {
        const m = await prisma.module.create({
          data: { courseId: course.id, title: mod.title, sortOrder: mi },
        });
        for (const [li, lessonTitle] of mod.lessons.entries()) {
          await prisma.lesson.create({
            data: {
              moduleId: m.id,
              courseId: course.id,
              slug: slugify(lessonTitle),
              title: lessonTitle,
              sortOrder: li,
              durationMinutes: 6 + ((mi * 7 + li * 5 + c.title.length) % 14),
              content: lessonMarkdown(c, mod.title, lessonTitle, li),
              isPreview: mi === 0 && li === 0,
            },
          });
        }
      }
    }
  }
}

async function seedUsers() {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@edutech.local").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe-Admin-2026!";
  const demoPassword = process.env.SEED_DEMO_PASSWORD ?? "Student-Demo-2026!";

  if (!(await prisma.user.findUnique({ where: { email: adminEmail } }))) {
    await prisma.user.create({
      data: { email: adminEmail, passwordHash: await hashPassword(adminPassword), role: "ADMIN" },
    });
    console.info(`  ✓ admin ${adminEmail}`);
  }

  const demoHash = await hashPassword(demoPassword);
  const demos = [
    {
      email: "free@edutech.local",
      firstName: "Ayşe",
      lastName: "Demir",
      membership: "FREE" as const,
      city: "London",
      postcode: "N1 9GU",
    },
    {
      email: "premium@edutech.local",
      firstName: "Tom",
      lastName: "Harrison",
      membership: "PREMIUM" as const,
      city: "Manchester",
      postcode: "M1 1AE",
    },
  ];
  for (const d of demos) {
    if (await prisma.user.findUnique({ where: { email: d.email } })) continue;
    const user = await prisma.user.create({
      data: {
        email: d.email,
        passwordHash: demoHash,
        role: "STUDENT",
        student: {
          create: {
            firstName: d.firstName,
            lastName: d.lastName,
            dateOfBirth: new Date("1998-05-14T00:00:00.000Z"),
            phone: "07700 900123",
            addressLine1: "1 Example Street",
            city: d.city,
            postcode: d.postcode,
            country: "United Kingdom",
            termsAcceptedAt: new Date(),
            membership: d.membership,
            premiumGrantedAt: d.membership === "PREMIUM" ? new Date() : null,
          },
        },
      },
      select: { student: { select: { studentNumber: true } } },
    });
    console.info(`  ✓ ${d.membership.toLowerCase()} student ${d.email} → #${user.student?.studentNumber}`);
  }
}

async function main() {
  console.info("Seeding catalogue…");
  await seedCatalogue();
  console.info("Seeding users…");
  await seedUsers();
  const [categories, courses, lessons, students] = await Promise.all([
    prisma.category.count(),
    prisma.course.count(),
    prisma.lesson.count(),
    prisma.student.count(),
  ]);
  console.info(`Done: ${categories} categories, ${courses} courses, ${lessons} lessons, ${students} students.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
