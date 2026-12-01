import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarClock, Crown, Gift, History, Inbox } from "lucide-react";
import { getStudentForAdmin } from "@/server/admin";
import { hasActivePremium } from "@/lib/access";
import { nextFreeCourseSwitchAt } from "@/lib/free-course";
import { getFreeCourseCooldownDays } from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/utils";
import { clearFreeCourseAction, resetFreeCourseCooldownAction, revokePremiumAction } from "@/actions/admin";
import { AdminPageHeader, Panel } from "@/components/admin/admin-ui";
import { GrantPremiumForm } from "@/components/admin/membership-forms";
import { StudentIdCard } from "@/components/student/student-id-card";
import { Badge, MembershipBadge } from "@/components/ui/badge";
import { ConfirmForm } from "@/components/ui/confirm-dialog";
import { SubmitButton } from "@/components/ui/submit-button";

export const metadata: Metadata = { title: "Student" };

export default async function AdminStudentPage({ params }: PageProps<"/admin/students/[id]">) {
  const { id } = await params;
  const s = await getStudentForAdmin(id);
  if (!s) notFound();

  const premium = hasActivePremium(s);
  const expired = s.membership === "PREMIUM" && !premium;
  const nextSwitch = nextFreeCourseSwitchAt(s, getFreeCourseCooldownDays());
  const pendingRequest = s.premiumRequests.find((r) => r.status === "PENDING");

  const detail = (label: string, value: React.ReactNode) => (
    <div className="grid grid-cols-[9rem_1fr] gap-3 py-2.5">
      <dt className="text-fg-muted">{label}</dt>
      <dd className="font-medium text-fg">{value || "—"}</dd>
    </div>
  );

  return (
    <>
      <AdminPageHeader
        eyebrow={
          <Link href="/admin/students" className="inline-flex items-center gap-1 hover:text-fg hover:underline">
            <ArrowLeft className="size-4" aria-hidden /> All students
          </Link>
        }
        title={`${s.title ? `${s.title} ` : ""}${s.firstName} ${s.lastName}`}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono font-semibold text-fg">#{s.studentNumber}</span>
            <MembershipBadge tier={premium ? "PREMIUM" : "FREE"} />
            {expired && <Badge tone="danger">Premium expired {formatDate(s.premiumExpiresAt)}</Badge>}
            {pendingRequest && <Badge tone="gold">Premium requested</Badge>}
          </span>
        }
      />

      <div className="grid gap-8 xl:grid-cols-[1fr_24rem]">
        <div className="space-y-8">
          <Panel title="Personal details">
            <dl className="divide-y divide-line text-sm">
              {detail("Email", s.user.email)}
              {detail("Date of birth", formatDate(s.dateOfBirth))}
              {detail("Phone", s.phone)}
              {detail(
                "Address",
                <>
                  {[s.addressLine1, s.addressLine2, s.city, s.county].filter(Boolean).join(", ")}
                  <br />
                  {s.postcode}, {s.country}
                </>,
              )}
              {detail("Marketing", s.marketingOptIn ? "Opted in" : "Not opted in")}
              {detail("Terms accepted", formatDateTime(s.termsAcceptedAt))}
              {detail("Registered", formatDateTime(s.createdAt))}
            </dl>
          </Panel>

          <Panel title="Enrolments" description={`${s._count.lessonProgress} lessons completed in total`}>
            {s.enrolments.length ? (
              <ul className="divide-y divide-line text-sm">
                {s.enrolments.map((e) => (
                  <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <Link href={`/courses/${e.course.slug}`} className="font-semibold text-link hover:underline">
                      {e.course.title}
                    </Link>
                    <span className="text-fg-muted">Last active {formatDate(e.lastAccessedAt)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-fg-muted">Not enrolled on any courses yet.</p>
            )}
          </Panel>

          <Panel title={<span className="inline-flex items-center gap-2"><History className="size-4" aria-hidden /> Membership history</span>}>
            {s.membershipChanges.length ? (
              <ol className="space-y-3 text-sm">
                {s.membershipChanges.map((c) => (
                  <li key={c.id} className="rounded-xl border border-line p-3">
                    <p className="font-semibold text-fg">
                      {c.from} → {c.to}
                      {c.expiresAt && <span className="font-normal text-fg-muted"> (expires {formatDate(c.expiresAt)})</span>}
                    </p>
                    <p className="text-xs text-fg-muted">
                      {formatDateTime(c.createdAt)} by {c.changedBy?.email ?? "system"}
                    </p>
                    {c.note && <p className="mt-1 text-fg-muted">“{c.note}”</p>}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-fg-muted">No membership changes yet.</p>
            )}
          </Panel>
        </div>

        <div className="space-y-8">
          <StudentIdCard
            firstName={s.firstName}
            lastName={s.lastName}
            studentNumber={s.studentNumber}
            membership={premium ? "PREMIUM" : "FREE"}
            memberSince={s.createdAt}
          />

          <Panel id="membership" title={<span className="inline-flex items-center gap-2"><Crown className="size-4 text-gold-600 dark:text-gold-300" aria-hidden /> Premium</span>}>
            <div className="space-y-4 text-sm">
              {premium && (
                <p className="text-fg-muted">
                  Premium since {formatDate(s.premiumGrantedAt)}
                  {s.premiumExpiresAt ? `, expires ${formatDate(s.premiumExpiresAt)}` : ", no expiry"}.
                </p>
              )}
              {pendingRequest && (
                <div className="rounded-xl border border-gold-300 bg-gold-100/60 p-3 dark:border-gold-400/30 dark:bg-gold-400/10">
                  <p className="flex items-center gap-2 font-semibold text-fg">
                    <Inbox className="size-4" aria-hidden /> Requested {formatDate(pendingRequest.createdAt)}
                  </p>
                  {pendingRequest.message && <p className="mt-1 text-fg-muted">“{pendingRequest.message}”</p>}
                  <p className="mt-1 text-xs text-fg-muted">Granting Premium approves this request.</p>
                </div>
              )}
              <GrantPremiumForm studentId={s.id} isPremium={premium} />
              {s.membership === "PREMIUM" && (
                <ConfirmForm
                  action={revokePremiumAction}
                  fields={{ studentId: s.id }}
                  trigger="Revoke Premium"
                  triggerClassName="w-full"
                  triggerSize="md"
                  title="Revoke Premium membership?"
                  description="The student will return to a free membership and keep access only to their selected free course."
                  confirmLabel="Revoke Premium"
                  noteLabel="Reason"
                />
              )}
            </div>
          </Panel>

          <Panel title={<span className="inline-flex items-center gap-2"><Gift className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden /> Free course</span>}>
            <div className="space-y-4 text-sm">
              {s.freeCourse ? (
                <>
                  <p>
                    <Link href={`/courses/${s.freeCourse.slug}`} className="font-semibold text-link hover:underline">
                      {s.freeCourse.title}
                    </Link>
                  </p>
                  <p className="flex items-center gap-2 text-fg-muted">
                    <CalendarClock className="size-4" aria-hidden />
                    {nextSwitch && nextSwitch > new Date()
                      ? `Can switch on ${formatDate(nextSwitch)}`
                      : "Can switch now"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {nextSwitch && nextSwitch > new Date() && (
                      <form action={resetFreeCourseCooldownAction}>
                        <input type="hidden" name="studentId" value={s.id} />
                        <SubmitButton variant="secondary" size="sm">
                          Reset cooldown
                        </SubmitButton>
                      </form>
                    )}
                    <form action={clearFreeCourseAction}>
                      <input type="hidden" name="studentId" value={s.id} />
                      <SubmitButton variant="ghost" size="sm">
                        Clear selection
                      </SubmitButton>
                    </form>
                  </div>
                </>
              ) : (
                <p className="text-fg-muted">No free course selected.</p>
              )}
              {s.freeCourseSelections.length > 0 && (
                <details className="rounded-xl border border-line">
                  <summary className="cursor-pointer px-3 py-2 font-semibold text-fg">Selection history</summary>
                  <ul className="space-y-1 border-t border-line p-3 text-xs text-fg-muted">
                    {s.freeCourseSelections.map((sel) => (
                      <li key={sel.id}>
                        {sel.course.title}: {formatDate(sel.selectedAt)} – {sel.endedAt ? formatDate(sel.endedAt) : "now"}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
