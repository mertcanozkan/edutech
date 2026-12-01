import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { createStudentAccount } from "@/server/registration";
import { applyFreeCourseSelection, ConcurrentChangeError } from "@/server/free-course";
import { createCourse, hasTestDb, resetDatabase, studentInput } from "../support/db";

const COOLDOWN = 30;
const NOW = new Date("2026-12-01T12:00:00Z");
const later = (days: number) => new Date(NOW.getTime() + days * 86_400_000);

describe.skipIf(!hasTestDb)("free course selection (PostgreSQL)", () => {
  beforeEach(resetDatabase);
  afterAll(() => prisma.$disconnect());

  async function setup() {
    const { studentId } = await createStudentAccount(studentInput(), "hash");
    const freeA = await createCourse({ slug: "free-a", isFree: true });
    const freeB = await createCourse({ slug: "free-b", isFree: true });
    const premium = await createCourse({ slug: "premium-c", isFree: false });
    return { studentId, freeA, freeB, premium };
  }

  it("records the first pick, the selection history and an enrolment", async () => {
    const { studentId, freeA } = await setup();
    const result = await applyFreeCourseSelection(studentId, freeA.id, COOLDOWN, NOW);
    expect(result).toEqual({ ok: true, kind: "first-pick" });

    const student = await prisma.student.findUniqueOrThrow({ where: { id: studentId } });
    expect(student.freeCourseId).toBe(freeA.id);
    expect(student.freeCourseSelectedAt?.toISOString()).toBe(NOW.toISOString());
    expect(await prisma.enrolment.count({ where: { studentId, courseId: freeA.id } })).toBe(1);
    expect(await prisma.freeCourseSelection.count({ where: { studentId, endedAt: null } })).toBe(1);
  });

  it("refuses Premium courses", async () => {
    const { studentId, premium } = await setup();
    expect(await applyFreeCourseSelection(studentId, premium.id, COOLDOWN, NOW)).toMatchObject({
      ok: false,
      reason: "not-free",
    });
  });

  it("enforces the cooldown, then allows a switch and closes the previous selection", async () => {
    const { studentId, freeA, freeB } = await setup();
    await applyFreeCourseSelection(studentId, freeA.id, COOLDOWN, NOW);

    const blocked = await applyFreeCourseSelection(studentId, freeB.id, COOLDOWN, later(5));
    expect(blocked).toMatchObject({ ok: false, reason: "cooldown" });

    const switched = await applyFreeCourseSelection(studentId, freeB.id, COOLDOWN, later(31));
    expect(switched).toEqual({ ok: true, kind: "switch" });

    const student = await prisma.student.findUniqueOrThrow({ where: { id: studentId } });
    expect(student.freeCourseId).toBe(freeB.id);
    const history = await prisma.freeCourseSelection.findMany({ where: { studentId }, orderBy: { selectedAt: "asc" } });
    expect(history).toHaveLength(2);
    expect(history[0].endedAt?.toISOString()).toBe(later(31).toISOString());
    expect(history[1].endedAt).toBeNull();
  });

  it("lets only one of two simultaneous picks win", async () => {
    const { studentId, freeA, freeB } = await setup();
    const results = await Promise.allSettled([
      applyFreeCourseSelection(studentId, freeA.id, COOLDOWN, NOW),
      applyFreeCourseSelection(studentId, freeB.id, COOLDOWN, NOW),
    ]);
    const wins = results.filter((r) => r.status === "fulfilled" && r.value.ok);
    expect(wins).toHaveLength(1);
    for (const r of results) {
      if (r.status === "rejected") expect(r.reason).toBeInstanceOf(ConcurrentChangeError);
    }
    expect(await prisma.freeCourseSelection.count({ where: { studentId, endedAt: null } })).toBe(1);
  });
});
