import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Crown, Gift, Inbox, Library, Users } from "lucide-react";
import { getAdminStats, getRecentStudents, listPremiumRequests } from "@/server/admin";
import { AdminPageHeader, DataTable, Panel, td, th } from "@/components/admin/admin-ui";
import { MembershipBadge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/misc";
import { ButtonLink } from "@/components/ui/button";
import { formatDate, formatNumber } from "@/lib/utils";

export default async function AdminOverviewPage() {
  const [stats, recent, pending] = await Promise.all([
    getAdminStats(),
    getRecentStudents(8),
    listPremiumRequests("PENDING"),
  ]);

  return (
    <>
      <AdminPageHeader
        title="Overview"
        description="A snapshot of students, membership and the catalogue."
        actions={
          <>
            <ButtonLink href="/admin/courses/new" size="sm">
              New course
            </ButtonLink>
            <ButtonLink href="/admin/students" variant="secondary" size="sm">
              Find a student
            </ButtonLink>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Students" value={formatNumber(stats.students)} icon={<Users className="size-5" aria-hidden />} />
        <StatCard label="Premium members" value={formatNumber(stats.premium)} icon={<Crown className="size-5" aria-hidden />} />
        <StatCard label="Free members" value={formatNumber(stats.free)} icon={<Gift className="size-5" aria-hidden />} />
        <StatCard
          label="Pending requests"
          value={formatNumber(stats.pendingRequests)}
          icon={<Inbox className="size-5" aria-hidden />}
        />
        <StatCard
          label="Published courses"
          value={formatNumber(stats.publishedCourses)}
          icon={<Library className="size-5" aria-hidden />}
          hint={`${stats.draftCourses} drafts`}
        />
        <StatCard label="Enrolments" value={formatNumber(stats.enrolments)} icon={<BookOpen className="size-5" aria-hidden />} />
        <StatCard
          label="Lessons completed"
          value={formatNumber(stats.completions)}
          icon={<CheckCircle2 className="size-5" aria-hidden />}
        />
      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-[1.5fr_1fr]">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-fg">Recent registrations</h2>
            <Link href="/admin/students" className="inline-flex items-center gap-1 text-sm font-semibold text-link hover:underline">
              All students <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <DataTable caption="Recent registrations">
            <thead>
              <tr>
                <th scope="col" className={th}>Student no.</th>
                <th scope="col" className={th}>Name</th>
                <th scope="col" className={th}>Membership</th>
                <th scope="col" className={th}>Joined</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((s) => (
                <tr key={s.id} className="hover:bg-bg-subtle/60">
                  <td className={`${td} font-mono font-semibold`}>{s.studentNumber}</td>
                  <td className={td}>
                    <Link href={`/admin/students/${s.id}`} className="font-semibold text-link hover:underline">
                      {s.firstName} {s.lastName}
                    </Link>
                    <span className="block text-xs text-fg-muted">{s.user.email}</span>
                  </td>
                  <td className={td}>
                    <MembershipBadge tier={s.membership} />
                  </td>
                  <td className={`${td} text-fg-muted`}>{formatDate(s.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </div>

        <Panel
          title="Pending Premium requests"
          actions={
            <Link href="/admin/requests" className="text-sm font-semibold text-link hover:underline">
              Manage
            </Link>
          }
        >
          {pending.length ? (
            <ul className="space-y-3">
              {pending.slice(0, 6).map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-line p-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-fg">
                      {r.student.firstName} {r.student.lastName}
                    </p>
                    <p className="text-xs text-fg-muted">
                      #{r.student.studentNumber} · {formatDate(r.createdAt)}
                    </p>
                  </div>
                  <ButtonLink href={`/admin/students/${r.student.id}#membership`} size="sm" variant="secondary">
                    Review
                  </ButtonLink>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-fg-muted">No pending requests. 🎉</p>
          )}
        </Panel>
      </div>
    </>
  );
}
