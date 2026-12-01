import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { listCoursesForAdmin } from "@/server/admin";
import { AdminPageHeader, DataTable, td, th } from "@/components/admin/admin-ui";
import { AccessBadge, Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { LEVEL_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Courses" };

export default async function AdminCoursesPage({ searchParams }: PageProps<"/admin/courses">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const courses = await listCoursesForAdmin({ q });

  return (
    <>
      <AdminPageHeader
        title="Courses"
        description={`${courses.length} courses`}
        actions={
          <ButtonLink href="/admin/courses/new" size="sm">
            <Plus className="size-4" aria-hidden /> New course
          </ButtonLink>
        }
      />
      {sp.deleted && (
        <Alert tone="success" className="mb-6" live>
          Course deleted.
        </Alert>
      )}
      <form method="get" role="search" aria-label="Search courses" className="mb-6 flex max-w-md gap-2">
        <label htmlFor="q" className="sr-only">
          Search courses
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search by title"
          className="h-11 flex-1 rounded-xl border border-line-strong bg-bg-elevated px-3.5 text-sm text-fg placeholder:text-fg-subtle"
        />
        <button type="submit" className="h-11 rounded-xl bg-ink-900 px-4 text-sm font-semibold text-white dark:bg-white dark:text-ink-950">
          Search
        </button>
      </form>
      <DataTable caption="Courses">
        <thead>
          <tr>
            <th scope="col" className={th}>Course</th>
            <th scope="col" className={th}>Category</th>
            <th scope="col" className={th}>Access</th>
            <th scope="col" className={th}>Status</th>
            <th scope="col" className={th}>Students</th>
            <th scope="col" className={th}>Updated</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((c) => (
            <tr key={c.id} className="hover:bg-bg-subtle/60">
              <td className={td}>
                <Link href={`/admin/courses/${c.id}`} className="font-semibold text-link hover:underline">
                  {c.title}
                </Link>
                <span className="block text-xs text-fg-muted">
                  {LEVEL_LABELS[c.level]} · {c._count.modules} modules
                </span>
              </td>
              <td className={`${td} text-fg-muted`}>{c.category.name}</td>
              <td className={td}>
                <AccessBadge isFree={c.isFree} />
              </td>
              <td className={td}>
                <div className="flex flex-wrap gap-1.5">
                  {c.isPublished ? <Badge tone="success">Published</Badge> : <Badge tone="warning">Draft</Badge>}
                  {c.isFeatured && <Badge tone="brand">Featured</Badge>}
                </div>
              </td>
              <td className={td}>{c._count.enrolments}</td>
              <td className={`${td} text-fg-muted`}>{formatDate(c.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </DataTable>
    </>
  );
}
