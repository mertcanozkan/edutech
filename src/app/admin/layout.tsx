import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut, ShieldCheck } from "lucide-react";
import { requireAdmin } from "@/lib/auth/dal";
import { getPendingRequestCount } from "@/server/admin";
import { logoutAction } from "@/actions/auth";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/layout/theme";
import { AdminNav } from "@/components/admin/admin-nav";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · EduTech" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdmin();
  const pending = await getPendingRequestCount();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl">
        <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
          <Logo />
          <span className="hidden items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-800 ring-1 ring-brand-200 sm:inline-flex dark:bg-brand-950 dark:text-brand-200 dark:ring-brand-800">
            <ShieldCheck className="size-3.5" aria-hidden /> Admin
          </span>
          <div className="ml-auto flex items-center gap-1">
            <span className="hidden text-sm text-fg-muted md:inline">{admin.email}</span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-fg-muted hover:bg-bg-subtle hover:text-fg"
            >
              <ExternalLink className="size-4" aria-hidden /> <span className="hidden sm:inline">View site</span>
              <span className="sr-only sm:hidden">View site</span>
            </Link>
            <ThemeToggle />
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex size-10 items-center justify-center rounded-xl text-fg-muted hover:bg-bg-subtle hover:text-fg"
              >
                <LogOut className="size-5" aria-hidden />
                <span className="sr-only">Sign out</span>
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="flex flex-1 flex-col lg:flex-row">
        <aside className="border-b border-line bg-bg-elevated/60 p-3 lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem)] lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:p-4">
          <AdminNav pendingRequests={pending} />
        </aside>
        <main id="main-content" className="min-w-0 flex-1 px-4 py-8 sm:px-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
