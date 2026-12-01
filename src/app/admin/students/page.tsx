import type { Metadata } from "next";
import Link from "next/link";
import { Search, Users } from "lucide-react";
import { listStudents } from "@/server/admin";
import { hasActivePremium } from "@/lib/access";
import { formatDate } from "@/lib/utils";
import { AdminPageHeader, DataTable, td, th } from "@/components/admin/admin-ui";
import { Badge, MembershipBadge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/misc";
import { Select } from "@/components/ui/form";

export const metadata: Metadata = { title: "Students" };

export default async function AdminStudentsPage({ searchParams }: PageProps<"/admin/students">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const tier = typeof sp.tier === "string" ? sp.tier : "";
  const page = Number(sp.page) || 1;
  const result = await listStudents({ q, tier, page });

  const href = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (tier) params.set("tier", tier);
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return s ? `/admin/students?${s}` : "/admin/students";
  };

  return (
    <>
      <AdminPageHeader title="Students" description={`${result.total} registered students`} />

      <form method="get" role="search" aria-label="Search students" className="card-surface mb-6 grid gap-3 p-4 sm:grid-cols-[1fr_12rem_auto] sm:items-end">
        <div>
          <label htmlFor="q" className="mb-1.5 block text-sm font-semibold text-fg">
            Search
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Name, email, postcode or 6-digit student number"
            className="h-11 w-full rounded-xl border border-line-strong bg-bg-elevated px-3.5 text-sm text-fg placeholder:text-fg-subtle focus:border-brand-500 focus:outline-3 focus:outline-brand-500/30"
          />
        </div>
        <div>
          <label htmlFor="tier" className="mb-1.5 block text-sm font-semibold text-fg">
            Membership
          </label>
          <Select id="tier" name="tier" defaultValue={tier} className="h-11">
            <option value="">All</option>
            <option value="FREE">Free</option>
            <option value="PREMIUM">Premium</option>
          </Select>
        </div>
        <button type="submit" className="bg-brand-gradient inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white">
          <Search className="size-4" aria-hidden /> Search
        </button>
      </form>

      {result.items.length ? (
        <DataTable caption="Students">
          <thead>
            <tr>
              <th scope="col" className={th}>Student no.</th>
              <th scope="col" className={th}>Name</th>
              <th scope="col" className={th}>Membership</th>
              <th scope="col" className={th}>Free course</th>
              <th scope="col" className={th}>Joined</th>
            </tr>
          </thead>
          <tbody>
            {result.items.map((s) => {
              const expired = s.membership === "PREMIUM" && !hasActivePremium({ ...s });
              return (
                <tr key={s.id} className="hover:bg-bg-subtle/60">
                  <td className={`${td} font-mono font-semibold`}>{s.studentNumber}</td>
                  <td className={td}>
                    <Link href={`/admin/students/${s.id}`} className="font-semibold text-link hover:underline">
                      {s.firstName} {s.lastName}
                    </Link>
                    <span className="block text-xs text-fg-muted">{s.user.email}</span>
                  </td>
                  <td className={td}>
                    <div className="flex flex-wrap gap-1.5">
                      <MembershipBadge tier={s.membership} />
                      {expired && <Badge tone="danger">Expired</Badge>}
                    </div>
                  </td>
                  <td className={`${td} text-fg-muted`}>{s.freeCourse?.title ?? "—"}</td>
                  <td className={`${td} text-fg-muted`}>{formatDate(s.createdAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      ) : (
        <EmptyState icon={<Users className="size-6" aria-hidden />} title="No students found">
          Try a different search.
        </EmptyState>
      )}
      <Pagination page={result.page} pageCount={result.pageCount} hrefFor={href} label="Students pagination" />
    </>
  );
}
