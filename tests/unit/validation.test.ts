import { describe, expect, it } from "vitest";
import {
  accountStepSchema,
  calculateAge,
  isValidUkPostcode,
  normaliseUkPostcode,
  registerSchema,
} from "@/lib/validation/auth";
import { lessonSchema } from "@/lib/validation/catalogue";
import { safeRedirectPath, slugify, toEmbedUrl } from "@/lib/utils";

const valid = {
  email: "  Ada.Lovelace@Example.co.uk ",
  password: "analytical engine 1843",
  confirmPassword: "analytical engine 1843",
  title: "Ms",
  firstName: "Ada",
  lastName: "Lovelace",
  dateOfBirth: "1995-12-10",
  phone: "+44 7700 900982",
  addressLine1: "12 St James's Square",
  addressLine2: "",
  city: "London",
  county: "",
  postcode: "sw1y4jh",
  country: "United Kingdom",
  acceptTerms: true,
  marketingOptIn: false,
};

describe("registerSchema", () => {
  it("accepts a valid registration and normalises fields", () => {
    const r = registerSchema.safeParse(valid);
    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(r.data.email).toBe("ada.lovelace@example.co.uk");
    expect(r.data.postcode).toBe("SW1Y 4JH");
    expect(r.data.dateOfBirth).toBeInstanceOf(Date);
    expect(r.data.addressLine2).toBeUndefined();
  });

  it("requires terms to be accepted", () => {
    const r = registerSchema.safeParse({ ...valid, acceptTerms: false });
    expect(r.success).toBe(false);
  });

  it("rejects applicants under 16", () => {
    const year = new Date().getUTCFullYear() - 15;
    const r = registerSchema.safeParse({ ...valid, dateOfBirth: `${year}-01-01` });
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error?.issues)).toContain("at least 16");
  });

  it("rejects impossible dates", () => {
    expect(registerSchema.safeParse({ ...valid, dateOfBirth: "1999-02-30" }).success).toBe(false);
  });

  it("validates UK postcodes only for UK addresses", () => {
    expect(registerSchema.safeParse({ ...valid, postcode: "12345" }).success).toBe(false);
    const ie = registerSchema.safeParse({ ...valid, postcode: "D02 X285", country: "Ireland" });
    expect(ie.success).toBe(true);
  });

  it("rejects mismatched passwords and passwords equal to the email", () => {
    expect(registerSchema.safeParse({ ...valid, confirmPassword: "different password" }).success).toBe(false);
    const sameAsEmail = accountStepSchema.safeParse({
      email: "someone@example.com",
      password: "someone@example.com",
      confirmPassword: "someone@example.com",
    });
    expect(sameAsEmail.success).toBe(false);
  });

  it("rejects short passwords and bad phone numbers", () => {
    expect(registerSchema.safeParse({ ...valid, password: "short", confirmPassword: "short" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, phone: "call me" }).success).toBe(false);
  });
});

describe("postcode helpers", () => {
  it.each(["SW1A 1AA", "sw1a1aa", "M1 1AE", "B33 8TH", "CR2 6XH", "DN55 1PT", "GIR 0AA"])("%s is valid", (pc) => {
    expect(isValidUkPostcode(pc)).toBe(true);
  });
  it.each(["12345", "ABC", "SW1A", "Q1 1AA"])("%s is invalid", (pc) => {
    expect(isValidUkPostcode(pc)).toBe(false);
  });
  it("normalises spacing and case", () => {
    expect(normaliseUkPostcode(" n1  9gu ")).toBe("N1 9GU");
  });
});

describe("calculateAge", () => {
  it("counts whole years", () => {
    const now = new Date("2026-12-01T00:00:00Z");
    expect(calculateAge(new Date("2010-12-01T00:00:00Z"), now)).toBe(16);
    expect(calculateAge(new Date("2010-12-02T00:00:00Z"), now)).toBe(15);
  });
});

describe("lessonSchema", () => {
  const base = { title: "Intro", slug: "intro", durationMinutes: "10", content: "Hello", isPreview: false };
  it("accepts YouTube links and rejects other video hosts", () => {
    expect(lessonSchema.safeParse({ ...base, videoUrl: "https://www.youtube.com/watch?v=abc123" }).success).toBe(true);
    expect(lessonSchema.safeParse({ ...base, videoUrl: "https://example.com/video.mp4" }).success).toBe(false);
  });
  it("validates slugs", () => {
    expect(lessonSchema.safeParse({ ...base, slug: "Not A Slug" }).success).toBe(false);
  });
});

describe("utils", () => {
  it("only allows same-site redirects", () => {
    expect(safeRedirectPath("/courses/a")).toBe("/courses/a");
    expect(safeRedirectPath("//evil.example")).toBe("/dashboard");
    expect(safeRedirectPath("https://evil.example")).toBe("/dashboard");
    expect(safeRedirectPath("/\\evil.example")).toBe("/dashboard");
  });
  it("creates URL slugs", () => {
    expect(slugify("Design & UX: Principles!")).toBe("design-and-ux-principles");
    expect(slugify("Türkçe Ders")).toBe("turkce-ders");
  });
  it("converts video URLs to privacy-friendly embeds", () => {
    expect(toEmbedUrl("https://youtu.be/abc123")).toBe("https://www.youtube-nocookie.com/embed/abc123");
    expect(toEmbedUrl("https://www.youtube.com/watch?v=abc123")).toBe("https://www.youtube-nocookie.com/embed/abc123");
    expect(toEmbedUrl("https://vimeo.com/76979871")).toBe("https://player.vimeo.com/video/76979871");
    expect(toEmbedUrl("https://example.com/x")).toBeNull();
  });
});
