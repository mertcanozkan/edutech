import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { createStudentAccount, EmailTakenError } from "@/server/registration";
import { hasTestDb, resetDatabase, studentInput } from "../support/db";

describe.skipIf(!hasTestDb)("student numbers (PostgreSQL)", () => {
  beforeEach(resetDatabase);
  afterAll(() => prisma.$disconnect());

  it("issues 400000 to the first student and increments from there", async () => {
    const a = await createStudentAccount(studentInput(), "hash");
    const b = await createStudentAccount(studentInput(), "hash");
    expect(a.studentNumber).toBe(400000);
    expect(b.studentNumber).toBe(400001);
  });

  it("issues unique six-digit numbers under concurrent registrations", async () => {
    const results = await Promise.all(
      Array.from({ length: 25 }, () => createStudentAccount(studentInput(), "hash")),
    );
    const numbers = results.map((r) => r.studentNumber).sort((x, y) => x - y);
    expect(new Set(numbers).size).toBe(25);
    expect(numbers[0]).toBe(400000);
    expect(numbers.at(-1)).toBe(400024);
    for (const n of numbers) expect(String(n)).toMatch(/^\d{6}$/);
  });

  it("rejects duplicate e-mail addresses (case-insensitively)", async () => {
    await createStudentAccount(studentInput({ email: "dup@example.test" }), "hash");
    await expect(createStudentAccount(studentInput({ email: "DUP@example.test" }), "hash")).rejects.toBeInstanceOf(
      EmailTakenError,
    );
  });

  it("enforces the 400000–999999 range at the database level", async () => {
    const user = await prisma.user.create({ data: { email: "range@example.test", passwordHash: "x" } });
    const base = studentInput();
    const row = {
      userId: user.id,
      firstName: base.firstName,
      lastName: base.lastName,
      dateOfBirth: base.dateOfBirth,
      phone: base.phone,
      addressLine1: base.addressLine1,
      city: base.city,
      postcode: base.postcode,
      termsAcceptedAt: new Date(),
    };
    await expect(prisma.student.create({ data: { ...row, studentNumber: 399999 } })).rejects.toThrow();
    await expect(prisma.student.create({ data: { ...row, studentNumber: 1000000 } })).rejects.toThrow();
  });

  it("does not consume student numbers for admin accounts", async () => {
    await prisma.user.create({ data: { email: "admin@example.test", passwordHash: "x", role: "ADMIN" } });
    const s = await createStudentAccount(studentInput(), "hash");
    expect(s.studentNumber).toBe(400000);
  });
});
