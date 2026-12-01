"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderTree, Inbox, LayoutDashboard, Library, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/admin/requests", label: "Premium requests", icon: Inbox, badge: "requests" as const },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/courses", label: "Courses", icon: Library },
];

export function AdminNav({ pendingRequests }: { pendingRequests: number }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin">
      <ul className="flex gap-1 overflow-x-auto lg:flex-col">
        {ITEMS.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                  active
                    ? "bg-brand-50 text-brand-800 ring-1 ring-inset ring-brand-200 dark:bg-brand-950/70 dark:text-brand-100 dark:ring-brand-800"
                    : "text-fg-muted hover:bg-bg-subtle hover:text-fg",
                )}
              >
                <item.icon className="size-4.5" aria-hidden />
                {item.label}
                {item.badge && pendingRequests > 0 && (
                  <span className="bg-gold-gradient ml-auto inline-flex min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-bold text-ink-950">
                    {pendingRequests}
                    <span className="sr-only"> pending</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
