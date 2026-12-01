import { describe, expect, it } from "vitest";
import {
  canSwitchFreeCourseNow,
  evaluateFreeCourseChange,
  nextFreeCourseSwitchAt,
  type FreeCourseStudent,
} from "@/lib/free-course";

const NOW = new Date("2026-12-01T12:00:00Z");
const COOLDOWN = 30;
const freeA = { id: "a", isFree: true, isPublished: true };
const freeB = { id: "b", isFree: true, isPublished: true };
const premium = { id: "p", isFree: false, isPublished: true };

function student(overrides: Partial<FreeCourseStudent> = {}): FreeCourseStudent {
  return {
    membership: "FREE",
    premiumExpiresAt: null,
    freeCourseId: null,
    freeCourseSelectedAt: null,
    ...overrides,
  };
}

const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86_400_000);

describe("evaluateFreeCourseChange", () => {
  it("allows the first pick immediately", () => {
    expect(evaluateFreeCourseChange(student(), freeA, COOLDOWN, NOW)).toEqual({ ok: true, kind: "first-pick" });
  });

  it("rejects premium-only courses", () => {
    expect(evaluateFreeCourseChange(student(), premium, COOLDOWN, NOW)).toEqual({ ok: false, reason: "not-free" });
  });

  it("rejects unpublished courses", () => {
    expect(evaluateFreeCourseChange(student(), { ...freeA, isPublished: false }, COOLDOWN, NOW)).toMatchObject({
      ok: false,
      reason: "unpublished",
    });
  });

  it("rejects re-selecting the same course", () => {
    const s = student({ freeCourseId: "a", freeCourseSelectedAt: daysAgo(40) });
    expect(evaluateFreeCourseChange(s, freeA, COOLDOWN, NOW)).toMatchObject({ ok: false, reason: "same-course" });
  });

  it("blocks switching during the cooldown and reports when it ends", () => {
    const s = student({ freeCourseId: "a", freeCourseSelectedAt: daysAgo(10) });
    const result = evaluateFreeCourseChange(s, freeB, COOLDOWN, NOW);
    expect(result).toMatchObject({ ok: false, reason: "cooldown" });
    expect(result.ok === false && result.nextAllowedAt?.toISOString()).toBe(daysAgo(10 - 30).toISOString());
  });

  it("allows switching once the cooldown has passed", () => {
    const s = student({ freeCourseId: "a", freeCourseSelectedAt: daysAgo(30) });
    expect(evaluateFreeCourseChange(s, freeB, COOLDOWN, NOW)).toEqual({ ok: true, kind: "switch" });
  });

  it("allows switching immediately after an admin resets the cooldown", () => {
    const s = student({ freeCourseId: "a", freeCourseSelectedAt: null });
    expect(evaluateFreeCourseChange(s, freeB, COOLDOWN, NOW)).toEqual({ ok: true, kind: "switch" });
  });

  it("tells active Premium members they don't need a free course", () => {
    const s = student({ membership: "PREMIUM" });
    expect(evaluateFreeCourseChange(s, freeA, COOLDOWN, NOW)).toMatchObject({ ok: false, reason: "premium-active" });
  });
});

describe("cooldown helpers", () => {
  it("returns null when nothing has been picked", () => {
    expect(nextFreeCourseSwitchAt(student(), COOLDOWN)).toBeNull();
    expect(canSwitchFreeCourseNow(student(), COOLDOWN, NOW)).toBe(true);
  });
  it("computes the next switch date", () => {
    const s = student({ freeCourseId: "a", freeCourseSelectedAt: new Date("2026-11-20T09:00:00Z") });
    expect(nextFreeCourseSwitchAt(s, COOLDOWN)?.toISOString()).toBe("2026-12-20T09:00:00.000Z");
    expect(canSwitchFreeCourseNow(s, COOLDOWN, NOW)).toBe(false);
  });
});
