import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { RegisterInput } from "@/lib/validation/auth";

export class EmailTakenError extends Error {
  constructor() {
    super("An account with this email address already exists");
  }
}

/**
 * Creates the login (User) and the Student profile in one atomic insert.
 * The six-digit student number is assigned by the database sequence, so it
 * is unique even under concurrent registrations.
 */
export async function createStudentAccount(
  input: Omit<RegisterInput, "password" | "confirmPassword" | "acceptTerms">,
  passwordHash: string,
  now: Date = new Date(),
): Promise<{ userId: string; studentId: string; studentNumber: number }> {
  try {
    const user = await prisma.user.create({
      data: {
        email: input.email.toLowerCase().trim(),
        passwordHash,
        role: "STUDENT",
        student: {
          create: {
            title: input.title ?? null,
            firstName: input.firstName,
            lastName: input.lastName,
            dateOfBirth: input.dateOfBirth,
            phone: input.phone,
            addressLine1: input.addressLine1,
            addressLine2: input.addressLine2 ?? null,
            city: input.city,
            county: input.county ?? null,
            postcode: input.postcode,
            country: input.country,
            marketingOptIn: input.marketingOptIn ?? false,
            termsAcceptedAt: now,
          },
        },
      },
      select: { id: true, student: { select: { id: true, studentNumber: true } } },
    });
    return {
      userId: user.id,
      studentId: user.student!.id,
      studentNumber: user.student!.studentNumber,
    };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new EmailTakenError();
    }
    throw error;
  }
}
