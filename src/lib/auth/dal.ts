import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/lib/constants";
import { validateSessionToken, type SessionUser } from "./session";

/**
 * Data Access Layer: the only place that turns the session cookie into a
 * user. Memoised per request with React `cache()`.
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const result = await validateSessionToken(token);
  return result?.user ?? null;
});

export type Viewer = SessionUser;
export type ViewerStudent = NonNullable<SessionUser["student"]>;

async function currentPathForRedirect(): Promise<string> {
  const h = await headers();
  return h.get("x-pathname") ?? "/dashboard";
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    const next = await currentPathForRedirect();
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }
  return user;
}

export async function requireStudent(): Promise<SessionUser & { student: ViewerStudent }> {
  const user = await requireUser();
  if (!user.student) {
    // Admin accounts have no student profile.
    redirect(user.role === "ADMIN" ? "/admin" : "/");
  }
  return user as SessionUser & { student: ViewerStudent };
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") notFound();
  return user;
}

/** For server actions: returns null instead of redirecting. */
export async function getActionUser() {
  return getCurrentUser();
}
