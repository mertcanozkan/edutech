import "server-only";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  SESSION_COOKIE,
  SESSION_REFRESH_THRESHOLD_DAYS,
  SESSION_TTL_DAYS,
} from "@/lib/constants";
import { generateToken, hashToken } from "./tokens";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Fields loaded with every session — kept narrow on purpose. */
const sessionUserSelect = {
  id: true,
  email: true,
  role: true,
  student: {
    select: {
      id: true,
      studentNumber: true,
      title: true,
      firstName: true,
      lastName: true,
      membership: true,
      premiumExpiresAt: true,
      freeCourseId: true,
      freeCourseSelectedAt: true,
    },
  },
} as const;

export async function createSession(userId: string): Promise<void> {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * DAY_MS);
  await prisma.session.create({ data: { id: hashToken(token), userId, expiresAt } });
  await setSessionCookie(token, expiresAt);
}

export async function validateSessionToken(token: string) {
  const sessionId = hashToken(token);
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    select: { id: true, expiresAt: true, user: { select: sessionUserSelect } },
  });
  if (!session) return null;

  const now = Date.now();
  if (session.expiresAt.getTime() <= now) {
    await prisma.session.delete({ where: { id: sessionId } }).catch(() => undefined);
    return null;
  }

  // Sliding expiry: extend in the database when the session is half used.
  // (proxy.ts refreshes the browser cookie's expiry on navigation.)
  if (session.expiresAt.getTime() - now < SESSION_REFRESH_THRESHOLD_DAYS * DAY_MS) {
    const expiresAt = new Date(now + SESSION_TTL_DAYS * DAY_MS);
    await prisma.session
      .update({ where: { id: sessionId }, data: { expiresAt } })
      .catch(() => undefined);
  }

  return { sessionId: session.id, user: session.user };
}

export type SessionUser = NonNullable<Awaited<ReturnType<typeof validateSessionToken>>>["user"];

export async function invalidateCurrentSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { id: hashToken(token) } });
  }
  store.delete(SESSION_COOKIE);
}

export async function invalidateAllUserSessions(userId: string, exceptToken?: string) {
  await prisma.session.deleteMany({
    where: {
      userId,
      ...(exceptToken ? { NOT: { id: hashToken(exceptToken) } } : {}),
    },
  });
}

async function setSessionCookie(token: string, expiresAt: Date) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}
