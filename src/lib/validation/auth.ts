import { z } from "zod";
import { COUNTRIES, MIN_STUDENT_AGE, TITLES } from "@/lib/constants";
import { optionalTrimmed, trimmed } from "./common";

// ── Primitive fields ─────────────────────────────────────────

export const emailField = z
  .string({ error: "Email address is required" })
  .trim()
  .toLowerCase()
  .min(1, { error: "Email address is required" })
  .max(254, { error: "Email address is too long" })
  .pipe(z.email({ error: "Enter an email address in the correct format, like name@example.com" }));

/** NCSC guidance: favour length over complexity rules. */
export const newPasswordField = z
  .string({ error: "Password is required" })
  .min(10, { error: "Password must be at least 10 characters" })
  .max(128, { error: "Password must be 128 characters or fewer" });

/** Whole years between `dob` and `now` (UTC dates). */
export function calculateAge(dob: Date, now: Date = new Date()): number {
  let age = now.getUTCFullYear() - dob.getUTCFullYear();
  const m = now.getUTCMonth() - dob.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < dob.getUTCDate())) age--;
  return age;
}

export const dateOfBirthField = z
  .string({ error: "Date of birth is required" })
  .trim()
  .min(1, { error: "Date of birth is required" })
  .regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Enter a real date of birth" })
  .transform((v, ctx) => {
    const d = new Date(`${v}T00:00:00.000Z`);
    if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) {
      ctx.addIssue({ code: "custom", message: "Enter a real date of birth" });
      return z.NEVER;
    }
    const age = calculateAge(d);
    if (age < MIN_STUDENT_AGE) {
      ctx.addIssue({ code: "custom", message: `You must be at least ${MIN_STUDENT_AGE} years old to register` });
      return z.NEVER;
    }
    if (age > 120) {
      ctx.addIssue({ code: "custom", message: "Enter a real date of birth" });
      return z.NEVER;
    }
    return d;
  });

export const phoneField = z
  .string({ error: "Phone number is required" })
  .trim()
  .min(1, { error: "Phone number is required" })
  .max(20, { error: "Enter a phone number, like 07700 900 982 or +44 7700 900 982" })
  .refine(
    (v) => /^\+?[\d\s()-]+$/.test(v) && v.replace(/\D/g, "").length >= 7 && v.replace(/\D/g, "").length <= 15,
    { error: "Enter a phone number, like 07700 900 982 or +44 7700 900 982" },
  );

const UK_POSTCODE = /^(GIR ?0AA|[A-PR-UWYZ](?:\d{1,2}|[A-HK-Y]\d{1,2}|\d[A-HJKPSTUW]|[A-HK-Y]\d[ABEHMNPRV-Y]) ?\d[ABD-HJLNP-UW-Z]{2})$/i;

export function isValidUkPostcode(value: string): boolean {
  return UK_POSTCODE.test(value.trim());
}

/** "sw1a1aa" → "SW1A 1AA" */
export function normaliseUkPostcode(value: string): string {
  const compact = value.replace(/\s+/g, "").toUpperCase();
  return `${compact.slice(0, -3)} ${compact.slice(-3)}`;
}

export const titleField = z
  .union([z.enum(TITLES), z.literal("")])
  .optional()
  .transform((v) => (v ? v : undefined));

export const countryField = z.enum(COUNTRIES, { error: "Select a country" });

// ── Registration (split into steps for the multi-step form) ──

export const accountStepSchema = z
  .object({
    email: emailField,
    password: newPasswordField,
    confirmPassword: z.string({ error: "Confirm your password" }).min(1, { error: "Confirm your password" }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    error: "Passwords do not match",
  })
  .refine((d) => d.password.toLowerCase() !== d.email.toLowerCase(), {
    path: ["password"],
    error: "Password must not be the same as your email address",
  });

export const personalStepSchema = z.object({
  title: titleField,
  firstName: trimmed("First name", 60),
  lastName: trimmed("Last name", 60),
  dateOfBirth: dateOfBirthField,
  phone: phoneField,
});

const addressShape = {
  addressLine1: trimmed("Address line 1", 120),
  addressLine2: optionalTrimmed(120),
  city: trimmed("Town or city", 80),
  county: optionalTrimmed(80),
  postcode: trimmed("Postcode", 12),
  country: countryField,
};

function refinePostcode<T extends { postcode: string; country: string }>(
  d: T,
  ctx: z.RefinementCtx,
) {
  if (d.country === "United Kingdom" && !isValidUkPostcode(d.postcode)) {
    ctx.addIssue({ code: "custom", path: ["postcode"], message: "Enter a real UK postcode, like SW1A 1AA" });
  }
}

function normalisePostcode<T extends { postcode: string; country: string }>(d: T): T {
  return d.country === "United Kingdom" ? { ...d, postcode: normaliseUkPostcode(d.postcode) } : d;
}

export const addressStepSchema = z.object(addressShape).superRefine(refinePostcode).transform(normalisePostcode);

export const consentStepSchema = z.object({
  acceptTerms: z.literal(true, { error: "You must accept the terms and privacy notice to continue" }),
  marketingOptIn: z.boolean().default(false),
});

export const registerSchema = z
  .object({
    email: emailField,
    password: newPasswordField,
    confirmPassword: z.string({ error: "Confirm your password" }).min(1, { error: "Confirm your password" }),
    title: titleField,
    firstName: trimmed("First name", 60),
    lastName: trimmed("Last name", 60),
    dateOfBirth: dateOfBirthField,
    phone: phoneField,
    ...addressShape,
    acceptTerms: z.literal(true, { error: "You must accept the terms and privacy notice to continue" }),
    marketingOptIn: z.boolean().default(false),
  })
  .superRefine((d, ctx) => {
    if (d.password !== d.confirmPassword) {
      ctx.addIssue({ code: "custom", path: ["confirmPassword"], message: "Passwords do not match" });
    }
    if (d.password.toLowerCase() === d.email.toLowerCase()) {
      ctx.addIssue({ code: "custom", path: ["password"], message: "Password must not be the same as your email address" });
    }
    refinePostcode(d, ctx);
  })
  .transform(normalisePostcode);

export type RegisterInput = z.output<typeof registerSchema>;

export const REGISTER_STEPS = [
  {
    id: "account",
    title: "Account",
    description: "Your sign-in details",
    fields: ["email", "password", "confirmPassword"],
    schema: accountStepSchema,
  },
  {
    id: "personal",
    title: "Personal details",
    description: "Tell us about you",
    fields: ["title", "firstName", "lastName", "dateOfBirth", "phone"],
    schema: personalStepSchema,
  },
  {
    id: "address",
    title: "Address",
    description: "Where you live",
    fields: ["addressLine1", "addressLine2", "city", "county", "postcode", "country"],
    schema: addressStepSchema,
  },
  {
    id: "review",
    title: "Review & consent",
    description: "Check and confirm",
    fields: ["acceptTerms", "marketingOptIn"],
    schema: consentStepSchema,
  },
] as const;

// ── Sign in / password management ────────────────────────────

export const loginSchema = z.object({
  email: emailField,
  password: z.string({ error: "Enter your password" }).min(1, { error: "Enter your password" }).max(128),
  next: z.string().optional(),
});

export const forgotPasswordSchema = z.object({ email: emailField });

export const resetPasswordSchema = z
  .object({
    token: z.string().min(10),
    password: newPasswordField,
    confirmPassword: z.string().min(1, { error: "Confirm your new password" }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    error: "Passwords do not match",
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { error: "Enter your current password" }),
    newPassword: newPasswordField,
    confirmPassword: z.string().min(1, { error: "Confirm your new password" }),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    path: ["confirmPassword"],
    error: "Passwords do not match",
  });

// ── Account (profile) update ─────────────────────────────────

export const profileSchema = z
  .object({
    title: titleField,
    firstName: trimmed("First name", 60),
    lastName: trimmed("Last name", 60),
    dateOfBirth: dateOfBirthField,
    phone: phoneField,
    ...addressShape,
    marketingOptIn: z.boolean().default(false),
  })
  .superRefine(refinePostcode)
  .transform(normalisePostcode);
