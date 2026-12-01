import type { Metadata } from "next";
import Link from "next/link";
import { SearchX, SlidersHorizontal } from "lucide-react";
import { CourseCard, CourseGrid } from "@/components/courses/course-card";
import { PageHero } from "@/components/layout/page-hero";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/misc";
import { ButtonLink } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import { LEVEL_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { getCategoriesWithCounts, searchCourses } from "@/server/catalogue";

export const metadata: Metadata = {
  title: "All courses",
  description: "Browse every EduTech course by category, level and access type.",
};

function str(v: string | string[] | undefined) {
  return typeof v === "string" ? v : undefined;
}

export default async function CoursesPage({ searchParams }: PageProps<"/courses">) {
  const sp = await searchParams;
  const params = {
    q: str(sp.q),
    category: str(sp.category),
    level: str(sp.level),
    access: str(sp.access),
    page: Number(str(sp.page)) || 1,
  };
  const [categories, result] = await Promise.all([getCategoriesWithCounts(), searchCourses(params)]);

  const hrefWith = (overrides: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    const merged = { ...params, page: undefined, ...overrides } as Record<string, unknown>;
    for (const [k, v] of Object.entries(merged)) {
      if (v !== undefined && v !== "" && v !== null) next.set(k, String(v));
    }
    const qs = next.toString();
    return qs ? `/courses?${qs}` : "/courses";
  };

  const activeCategory = categories.find((c) => c.slug === params.category);
  const hasFilters = Boolean(params.q || params.category || params.level || params.access);

  return (
    <>
      <PageHero
        eyebrow="Course catalogue"
        title={activeCategory ? activeCategory.name : params.access === "free" ? "Free courses" : "Explore all courses"}
        description={
          params.access === "free"
            ? "Free members can choose any one of these courses to study in full."
            : "Expert-led courses across every topic. Filter by category, level or access to find your perfect fit."
        }
      />

      <div className="container-page py-12">
        {/* Category pills */}
        <nav aria-label="Filter by category" className="-mx-1 mb-8 overflow-x-auto pb-2">
          <ul className="flex min-w-max gap-2 px-1">
            <li>
              <Link
                href={hrefWith({ category: undefined })}
                aria-current={!params.category ? "true" : undefined}
                className={pill(!params.category)}
              >
                All
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={hrefWith({ category: c.slug })}
                  aria-current={params.category === c.slug ? "true" : undefined}
                  className={pill(params.category === c.slug)}
                >
                  {c.name} <span className="opacity-70">({c.courseCount})</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Filters (works without JavaScript) */}
        <form
          method="get"
          action="/courses"
          role="search"
          aria-label="Search and filter courses"
          className="card-surface mb-10 grid gap-4 p-4 sm:p-5 md:grid-cols-[1fr_auto_auto_auto_auto] md:items-end"
        >
          {params.category && <input type="hidden" name="category" value={params.category} />}
          <div>
            <label htmlFor="q" className="mb-1.5 block text-sm font-semibold text-fg">
              Search
            </label>
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={params.q}
              placeholder="e.g. React, networking, photography"
              className="h-12 w-full rounded-xl border border-line-strong bg-bg-elevated px-3.5 text-fg placeholder:text-fg-subtle focus:border-brand-500 focus:outline-3 focus:outline-brand-500/30"
            />
          </div>
          <div>
            <label htmlFor="level" className="mb-1.5 block text-sm font-semibold text-fg">
              Level
            </label>
            <Select id="level" name="level" defaultValue={params.level ?? ""} className="md:w-44">
              <option value="">Any level</option>
              {Object.entries(LEVEL_LABELS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor="access" className="mb-1.5 block text-sm font-semibold text-fg">
              Access
            </label>
            <Select id="access" name="access" defaultValue={params.access ?? ""} className="md:w-40">
              <option value="">Free & Premium</option>
              <option value="free">Free only</option>
              <option value="premium">Premium only</option>
            </Select>
          </div>
          <button
            type="submit"
            className="bg-brand-gradient inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white"
          >
            <SlidersHorizontal className="size-4" aria-hidden /> Apply
          </button>
          {hasFilters && (
            <Link href="/courses" className="inline-flex h-12 items-center justify-center rounded-xl px-3 text-sm font-semibold text-link hover:underline">
              Clear all
            </Link>
          )}
        </form>

        <p className="mb-6 text-sm font-medium text-fg-muted" role="status">
          Showing {result.items.length} of {result.total} {result.total === 1 ? "course" : "courses"}
          {params.q ? (
            <>
              {" "}
              for “<strong className="text-fg">{params.q}</strong>”
            </>
          ) : null}
        </p>

        {result.items.length ? (
          <CourseGrid>
            {result.items.map((c) => (
              <CourseCard key={c.id} course={c} headingLevel="h2" />
            ))}
          </CourseGrid>
        ) : (
          <EmptyState
            icon={<SearchX className="size-6" aria-hidden />}
            title="No courses match your filters"
            action={<ButtonLink href="/courses" variant="secondary">Clear filters</ButtonLink>}
          >
            Try a different search term or remove a filter.
          </EmptyState>
        )}

        <Pagination
          page={result.page}
          pageCount={result.pageCount}
          hrefFor={(p) => hrefWith({ page: p > 1 ? String(p) : undefined })}
        />
      </div>
    </>
  );
}

function pill(active: boolean) {
  return cn(
    "inline-flex h-10 items-center gap-1 rounded-full px-4 text-sm font-semibold transition-colors",
    active
      ? "bg-ink-900 text-white dark:bg-white dark:text-ink-950"
      : "bg-bg-elevated text-fg-muted ring-1 ring-inset ring-line hover:text-fg hover:ring-line-strong",
  );
}
