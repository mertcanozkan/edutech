import type { Metadata } from "next";
import Link from "next/link";
import { Inbox } from "lucide-react";
import { listPremiumRequests } from "@/server/admin";
import { declineRequestAction } from "@/actions/admin";
import { formatDate, formatDateTime } from "@/lib/utils";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { GrantPremiumForm } from "@/components/admin/membership-forms";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { ConfirmForm } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/misc";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Premium requests" };

const TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "APPROVED", label: "Approved" },
  { key: "DECLINED", label: "Declined" },
] as const;

export default async function AdminRequestsPage({ searchParams }: PageProps<"/admin/requests">) {
  const sp = await searchParams;
  const status = TABS.find((t) => t.key === sp.status)?.key ?? "PENDING";
  const requests = await listPremiumRequests(status);

  return (
    <>
      <AdminPageHeader
        title="Premium requests"
        description="Students who have asked to upgrade. Approving grants Premium immediately."
      />
      {sp.approved && (
        <Alert tone="success" className="mb-6" live>
          Request approved — Premium membership granted.
        </Alert>
      )}
      <nav aria-label="Request status" className="mb-6 flex gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/requests?status=${t.key}`}
            aria-current={status === t.key ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold",
              status === t.key
                ? "bg-ink-900 text-white dark:bg-white dark:text-ink-950"
                : "bg-bg-elevated text-fg-muted ring-1 ring-inset ring-line hover:text-fg",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {requests.length === 0 ? (
        <EmptyState icon={<Inbox className="size-6" aria-hidden />} title={`No ${status.toLowerCase()} requests`} />
      ) : (
        <ul className="space-y-4">
          {requests.map((r) => (
            <li key={r.id} className="card-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <Link href={`/admin/students/${r.student.id}`} className="text-lg font-bold text-link hover:underline">
                    {r.student.firstName} {r.student.lastName}
                  </Link>
                  <p className="text-sm text-fg-muted">
                    <span className="font-mono font-semibold text-fg">#{r.student.studentNumber}</span> · {r.student.user.email} ·{" "}
                    {r.student.phone}
                  </p>
                  <p className="mt-1 text-xs text-fg-subtle">Requested {formatDateTime(r.createdAt)}</p>
                </div>
                <Badge tone={r.status === "PENDING" ? "gold" : r.status === "APPROVED" ? "success" : "neutral"}>
                  {r.status.charAt(0) + r.status.slice(1).toLowerCase()}
                </Badge>
              </div>
              {r.message && (
                <blockquote className="mt-4 rounded-xl border-l-4 border-brand-400 bg-bg-subtle px-4 py-3 text-sm text-fg-muted">
                  {r.message}
                </blockquote>
              )}
              {r.status === "PENDING" ? (
                <div className="mt-4 flex flex-wrap items-start gap-3">
                  <details className="group min-w-[18rem] flex-1 rounded-2xl border border-line">
                    <summary className="cursor-pointer list-none rounded-2xl px-4 py-2.5 text-sm font-semibold text-fg hover:bg-bg-subtle [&::-webkit-details-marker]:hidden">
                      Approve & grant Premium…
                    </summary>
                    <div className="border-t border-line p-4">
                      <GrantPremiumForm
                        studentId={r.student.id}
                        isPremium={r.student.membership === "PREMIUM"}
                        redirectTo="/admin/requests?approved=1"
                      />
                    </div>
                  </details>
                  <ConfirmForm
                    action={declineRequestAction}
                    fields={{ requestId: r.id }}
                    trigger="Decline"
                    triggerSize="md"
                    title="Decline this request?"
                    description="The student will see that their request was declined, along with your note."
                    confirmLabel="Decline request"
                    noteLabel="Note to the student"
                  />
                </div>
              ) : (
                <p className="mt-3 text-sm text-fg-muted">
                  {r.status === "APPROVED" ? "Approved" : "Declined"} {formatDate(r.handledAt)} by{" "}
                  {r.handledBy?.email ?? "an admin"}
                  {r.adminNote ? ` — “${r.adminNote}”` : ""}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
