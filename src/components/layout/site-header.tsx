import { getCurrentUser } from "@/lib/auth/dal";
import { hasActivePremium } from "@/lib/access";
import { getNavData } from "@/server/catalogue";
import { HeaderShell } from "./header-client";
import type { NavUser } from "./types";

export async function SiteHeader() {
  const [user, nav] = await Promise.all([getCurrentUser(), getNavData()]);

  const navUser: NavUser | null = user
    ? {
        email: user.email,
        role: user.role,
        firstName: user.student?.firstName ?? "Admin",
        lastName: user.student?.lastName ?? "",
        studentNumber: user.student?.studentNumber ?? null,
        premium: hasActivePremium(user.student),
      }
    : null;

  return <HeaderShell user={navUser} categories={nav.categories} freeCourses={nav.freeCourses} />;
}
