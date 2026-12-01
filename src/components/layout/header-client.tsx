"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type RefObject } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Crown,
  Gift,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { CategoryIcon } from "@/components/brand/category-icon";
import { ButtonLink } from "@/components/ui/button";
import { Avatar } from "@/components/ui/misc";
import { logoutAction } from "@/actions/auth";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme";
import type { NavCategory, NavFreeCourse, NavUser } from "./types";

interface Props {
  user: NavUser | null;
  categories: NavCategory[];
  freeCourses: NavFreeCourse[];
}

/** Open state that automatically resets when the route changes. */
function useRouteScopedToggle() {
  const pathname = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  return {
    open,
    setOpen: (v: boolean) => setOpenAt(v ? pathname : null),
    toggle: () => setOpenAt(open ? null : pathname),
  };
}

/** Close on Escape (returning focus to the trigger) and on outside clicks. */
function useDismiss(
  open: boolean,
  close: () => void,
  containerRef: RefObject<HTMLElement | null>,
  triggerRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        close();
        triggerRef.current?.focus();
      }
    }
    function onPointer(e: PointerEvent) {
      if (!containerRef.current?.contains(e.target as Node)) close();
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open, close, containerRef, triggerRef]);
}

export function HeaderShell({ user, categories, freeCourses }: Props) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const mega = useRouteScopedToggle();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Over the home hero the bar is transparent with light text.
  const overlay = pathname === "/" && !scrolled && !mega.open;
  const tone = overlay ? "light" : "auto";

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-[background-color,border-color,box-shadow] duration-300",
        overlay
          ? "border-b border-transparent bg-transparent"
          : mega.open
            ? "border-b border-line bg-bg-elevated"
            : "border-b border-line bg-bg/90 shadow-[0_1px_0_rgb(7_11_24/0.02)] backdrop-blur-xl backdrop-saturate-150",
      )}
    >
      <div className="container-page flex h-18 items-center gap-4">
        <Logo tone={tone} className="shrink-0" />

        <nav aria-label="Main" className="ml-6 hidden items-center gap-1 lg:flex">
          <CoursesMegaMenu
            state={mega}
            tone={tone}
            categories={categories}
            freeCourses={freeCourses}
            active={pathname.startsWith("/courses") || pathname.startsWith("/categories")}
          />
          <NavLink href="/courses?access=free" tone={tone} active={false}>
            Free courses
          </NavLink>
          <NavLink href="/membership" tone={tone} active={pathname === "/membership"}>
            Membership
          </NavLink>
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <SearchPopover tone={tone} />
          <ThemeToggle tone={tone} className="hidden sm:inline-flex" />
          {user ? (
            <UserMenu user={user} tone={tone} />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/login"
                className={cn(
                  "rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
                  tone === "light" ? "text-white/90 hover:bg-white/10 hover:text-white" : "text-fg-muted hover:bg-bg-subtle hover:text-fg",
                )}
              >
                Sign in
              </Link>
              <ButtonLink href="/register" size="sm" className="px-4">
                Start free
              </ButtonLink>
            </div>
          )}
          <MobileNav user={user} categories={categories} tone={tone} />
        </div>
      </div>
    </header>
  );
}

function NavLink({
  href,
  tone,
  active,
  children,
}: {
  href: string;
  tone: "light" | "auto";
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-xl px-3.5 py-2 text-[0.94rem] font-semibold transition-colors",
        tone === "light"
          ? "text-white/85 hover:bg-white/10 hover:text-white"
          : "text-fg-muted hover:bg-bg-subtle hover:text-fg aria-[current=page]:text-fg",
      )}
    >
      {children}
    </Link>
  );
}

function CoursesMegaMenu({
  state,
  tone,
  categories,
  freeCourses,
  active,
}: {
  state: ReturnType<typeof useRouteScopedToggle>;
  tone: "light" | "auto";
  categories: NavCategory[];
  freeCourses: NavFreeCourse[];
  active: boolean;
}) {
  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { open, setOpen } = state;
  useDismiss(open, () => setOpen(false), containerRef, triggerRef);

  return (
    <div ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={state.toggle}
        className={cn(
          "inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-[0.94rem] font-semibold transition-colors",
          tone === "light" ? "text-white/85 hover:bg-white/10 hover:text-white" : "text-fg-muted hover:bg-bg-subtle hover:text-fg",
          (open || active) && tone !== "light" && "text-fg",
        )}
      >
        Courses
        <ChevronDown className={cn("size-4 transition-transform duration-200", open && "rotate-180")} aria-hidden />
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-b border-line bg-bg-elevated shadow-lift"
      >
        <div className="container-page grid gap-8 py-8 lg:grid-cols-[1fr_20rem]">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-fg-subtle">Browse by category</p>
              <Link href="/courses" className="inline-flex items-center gap-1 text-sm font-semibold text-link hover:underline">
                All courses <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <ul className="grid gap-1 sm:grid-cols-2 xl:grid-cols-3">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/categories/${c.slug}`}
                    className="group flex items-start gap-3 rounded-2xl p-3 transition-colors hover:bg-bg-subtle"
                  >
                    <span className="bg-brand-gradient flex size-10 shrink-0 items-center justify-center rounded-xl text-white shadow-soft transition-transform group-hover:scale-105">
                      <CategoryIcon name={c.icon} className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-fg">{c.name}</span>
                      <span className="block text-sm text-fg-muted">
                        {c.courseCount} {c.courseCount === 1 ? "course" : "courses"}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <aside className="bg-midnight relative overflow-hidden rounded-3xl p-6 text-white" aria-label="Start for free">
            <div className="bg-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden />
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold ring-1 ring-white/20">
                <Gift className="size-3.5" aria-hidden /> Start free
              </span>
              <p className="mt-3 font-display text-lg font-bold">Pick one free course — on us.</p>
              <ul className="mt-4 space-y-2">
                {freeCourses.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/courses/${c.slug}`}
                      className="block rounded-xl bg-white/5 px-3 py-2 text-sm ring-1 ring-white/10 transition-colors hover:bg-white/10"
                    >
                      <span className="block font-semibold">{c.title}</span>
                      <span className="text-xs text-white/80">{c.category.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/membership"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 hover:underline"
              >
                <Crown className="size-4" aria-hidden /> Unlock everything with Premium
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function SearchPopover({ tone }: { tone: "light" | "auto" }) {
  const state = useRouteScopedToggle();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelId = useId();
  useDismiss(state.open, () => state.setOpen(false), containerRef, triggerRef);

  useEffect(() => {
    if (state.open) inputRef.current?.focus();
  }, [state.open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={state.toggle}
        aria-expanded={state.open}
        aria-controls={panelId}
        className={cn(
          "inline-flex size-10 items-center justify-center rounded-xl transition-colors",
          tone === "light" ? "text-white/85 hover:bg-white/10 hover:text-white" : "text-fg-muted hover:bg-bg-subtle hover:text-fg",
        )}
      >
        <Search className="size-5" aria-hidden />
        <span className="sr-only">Search courses</span>
      </button>
      <div
        id={panelId}
        hidden={!state.open}
        className="absolute right-0 top-full mt-2 w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-line bg-bg-elevated p-3 shadow-lift"
      >
        <form action="/courses" method="get" role="search" className="flex gap-2">
          <label htmlFor={`${panelId}-q`} className="sr-only">
            Search courses
          </label>
          <input
            ref={inputRef}
            id={`${panelId}-q`}
            name="q"
            type="search"
            placeholder="Search courses, topics, instructors…"
            className="h-11 min-w-0 flex-1 rounded-xl border border-line-strong bg-bg px-3.5 text-sm text-fg placeholder:text-fg-subtle focus:border-brand-500 focus:outline-3 focus:outline-brand-500/30"
          />
          <button type="submit" className="bg-brand-gradient inline-flex h-11 items-center rounded-xl px-4 text-sm font-semibold text-white">
            Search
          </button>
        </form>
      </div>
    </div>
  );
}

function UserMenu({ user, tone }: { user: NavUser; tone: "light" | "auto" }) {
  const state = useRouteScopedToggle();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  useDismiss(state.open, () => state.setOpen(false), containerRef, triggerRef);
  const isAdmin = user.role === "ADMIN";

  const item =
    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-fg-muted transition-colors hover:bg-bg-subtle hover:text-fg";

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={state.toggle}
        aria-expanded={state.open}
        aria-controls={panelId}
        className={cn(
          "flex items-center gap-2 rounded-full py-1 pl-1 pr-2.5 transition-colors",
          tone === "light" ? "text-white hover:bg-white/10" : "text-fg hover:bg-bg-subtle",
        )}
      >
        <Avatar firstName={user.firstName} lastName={user.lastName} premium={user.premium} />
        <span className="hidden text-sm font-semibold md:inline">{user.firstName}</span>
        <ChevronDown className="size-4 opacity-70" aria-hidden />
        <span className="sr-only">Account menu</span>
      </button>

      <div
        id={panelId}
        hidden={!state.open}
        className="absolute right-0 top-full mt-2 w-72 rounded-2xl border border-line bg-bg-elevated p-2 shadow-lift"
      >
        <div className="mb-1 rounded-xl bg-bg-subtle p-3">
          <p className="truncate font-semibold text-fg">
            {user.firstName} {user.lastName}
          </p>
          <p className="truncate text-xs text-fg-muted">{user.email}</p>
          <div className="mt-2 flex items-center gap-2 text-xs">
            {user.studentNumber && (
              <span className="rounded-md bg-bg-elevated px-2 py-0.5 font-mono font-semibold text-fg ring-1 ring-line">
                #{user.studentNumber}
              </span>
            )}
            {isAdmin ? (
              <span className="inline-flex items-center gap-1 font-semibold text-brand-700 dark:text-brand-300">
                <ShieldCheck className="size-3.5" aria-hidden /> Administrator
              </span>
            ) : user.premium ? (
              <span className="inline-flex items-center gap-1 font-semibold text-gold-700 dark:text-gold-300">
                <Crown className="size-3.5" aria-hidden /> Premium
              </span>
            ) : (
              <span className="font-semibold text-fg-muted">Free member</span>
            )}
          </div>
        </div>
        <ul>
          {isAdmin && (
            <li>
              <Link href="/admin" className={item}>
                <ShieldCheck className="size-4" aria-hidden /> Admin dashboard
              </Link>
            </li>
          )}
          {!isAdmin && (
            <>
              <li>
                <Link href="/dashboard" className={item}>
                  <LayoutDashboard className="size-4" aria-hidden /> Dashboard
                </Link>
              </li>
              <li>
                <Link href="/dashboard/courses" className={item}>
                  <BookOpen className="size-4" aria-hidden /> My courses
                </Link>
              </li>
              <li>
                <Link href="/account" className={item}>
                  <UserRound className="size-4" aria-hidden /> Account & details
                </Link>
              </li>
            </>
          )}
          <li className="mt-1 border-t border-line pt-1">
            <form action={logoutAction}>
              <button type="submit" className={item}>
                <LogOut className="size-4" aria-hidden /> Sign out
              </button>
            </form>
          </li>
        </ul>
      </div>
    </div>
  );
}

function MobileNav({
  user,
  categories,
  tone,
}: {
  user: NavUser | null;
  categories: NavCategory[];
  tone: "light" | "auto";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  // Close the drawer after navigating.
  useEffect(() => {
    if (ref.current?.open) ref.current.close();
  }, [pathname]);

  const link =
    "flex items-center justify-between rounded-xl px-3 py-3 text-base font-semibold text-fg hover:bg-bg-subtle";

  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className={cn(
          "inline-flex size-10 items-center justify-center rounded-xl lg:hidden",
          tone === "light" ? "text-white hover:bg-white/10" : "text-fg hover:bg-bg-subtle",
        )}
        aria-haspopup="dialog"
      >
        <Menu className="size-6" aria-hidden />
        <span className="sr-only">Open menu</span>
      </button>
      <dialog
        ref={ref}
        aria-label="Menu"
        onClick={(e) => {
          if (e.target === ref.current) ref.current?.close();
        }}
        className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-[min(24rem,100vw)] border-l border-line bg-bg-elevated p-0 text-fg backdrop:bg-ink-950/60 backdrop:backdrop-blur-sm"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-18 items-center justify-between border-b border-line px-4">
            <Logo />
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="inline-flex size-10 items-center justify-center rounded-xl text-fg hover:bg-bg-subtle"
            >
              <X className="size-6" aria-hidden />
              <span className="sr-only">Close menu</span>
            </button>
          </div>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto p-4">
            <ul className="space-y-1">
              <li>
                <Link href="/courses" className={link}>
                  All courses <ArrowRight className="size-4 text-fg-subtle" aria-hidden />
                </Link>
              </li>
              <li>
                <Link href="/courses?access=free" className={link}>
                  Free courses <ArrowRight className="size-4 text-fg-subtle" aria-hidden />
                </Link>
              </li>
              <li>
                <Link href="/membership" className={link}>
                  Membership <ArrowRight className="size-4 text-fg-subtle" aria-hidden />
                </Link>
              </li>
            </ul>
            <p className="mb-2 mt-6 px-3 text-xs font-bold uppercase tracking-[0.16em] text-fg-subtle">Categories</p>
            <ul className="space-y-0.5">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/categories/${c.slug}`}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-fg-muted hover:bg-bg-subtle hover:text-fg"
                  >
                    <CategoryIcon name={c.icon} className="size-4 text-brand-600 dark:text-brand-300" />
                    {c.name}
                    <span className="ml-auto text-xs text-fg-subtle">{c.courseCount}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-2 border-t border-line p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-fg-muted">Theme</span>
              <ThemeToggle />
            </div>
            {user ? (
              <>
                <ButtonLink href={user.role === "ADMIN" ? "/admin" : "/dashboard"} className="w-full">
                  {user.role === "ADMIN" ? "Admin dashboard" : "My dashboard"}
                </ButtonLink>
                <form action={logoutAction}>
                  <button type="submit" className="h-11 w-full rounded-xl text-sm font-semibold text-fg-muted hover:bg-bg-subtle">
                    Sign out
                  </button>
                </form>
              </>
            ) : (
              <>
                <ButtonLink href="/register" className="w-full">
                  Start learning free
                </ButtonLink>
                <ButtonLink href="/login" variant="secondary" className="w-full">
                  Sign in
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
