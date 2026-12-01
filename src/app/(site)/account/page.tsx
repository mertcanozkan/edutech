import type { Metadata } from "next";
import { Crown, IdCard, KeyRound, Mail, UserRound } from "lucide-react";
import { requireStudent } from "@/lib/auth/dal";
import { hasActivePremium } from "@/lib/access";
import { formatDate, toDateInputValue } from "@/lib/utils";
import { getLatestPremiumRequest, getStudentProfile } from "@/server/student";
import { PageHero } from "@/components/layout/page-hero";
import { StudentIdCard } from "@/components/student/student-id-card";
import { ChangePasswordForm, PremiumRequestForm, ProfileForm } from "@/components/forms/account-forms";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Account & details", robots: { index: false } };

export default async function AccountPage() {
  const user = await requireStudent();
  const [profile, request] = await Promise.all([
    getStudentProfile(user.student.id),
    getLatestPremiumRequest(user.student.id),
  ]);
  if (!profile) return null;
  const premium = hasActivePremium(user.student);

  return (
    <>
      <PageHero eyebrow="Account" title="Account & details" description="Manage your personal details, password and membership." />
      <div className="container-page grid gap-10 py-12 lg:grid-cols-[22rem_1fr]">
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <StudentIdCard
            firstName={profile.firstName}
            lastName={profile.lastName}
            studentNumber={profile.studentNumber}
            membership={premium ? "PREMIUM" : "FREE"}
            memberSince={profile.createdAt}
          />
          <dl className="card-surface divide-y divide-line text-sm">
            <div className="flex items-center gap-3 p-4">
              <IdCard className="size-4 text-brand-600 dark:text-brand-300" aria-hidden />
              <dt className="text-fg-muted">Student number</dt>
              <dd className="ml-auto font-mono font-bold text-fg">{profile.studentNumber}</dd>
            </div>
            <div className="flex items-center gap-3 p-4">
              <Mail className="size-4 text-brand-600 dark:text-brand-300" aria-hidden />
              <dt className="text-fg-muted">Email</dt>
              <dd className="ml-auto truncate font-medium text-fg">{profile.user.email}</dd>
            </div>
            <div className="flex items-center gap-3 p-4">
              <UserRound className="size-4 text-brand-600 dark:text-brand-300" aria-hidden />
              <dt className="text-fg-muted">Member since</dt>
              <dd className="ml-auto font-medium text-fg">{formatDate(profile.createdAt)}</dd>
            </div>
          </dl>
          <nav aria-label="Account sections" className="card-surface p-2 text-sm font-semibold">
            <a href="#details" className="block rounded-xl px-3 py-2 text-fg-muted hover:bg-bg-subtle hover:text-fg">Personal details</a>
            <a href="#password" className="block rounded-xl px-3 py-2 text-fg-muted hover:bg-bg-subtle hover:text-fg">Password</a>
            <a href="#premium" className="block rounded-xl px-3 py-2 text-fg-muted hover:bg-bg-subtle hover:text-fg">Membership</a>
          </nav>
        </aside>

        <div className="space-y-10">
          <section id="details" aria-labelledby="details-heading" className="card-surface scroll-mt-24 p-6 sm:p-8">
            <h2 id="details-heading" className="flex items-center gap-2 text-2xl font-extrabold text-fg">
              <UserRound className="size-6 text-brand-600 dark:text-brand-300" aria-hidden /> Personal details
            </h2>
            <p className="mb-6 mt-1 text-sm text-fg-muted">
              Your student number and email address can&apos;t be changed here. Contact us if they need updating.
            </p>
            <ProfileForm
              defaults={{
                title: profile.title ?? "",
                firstName: profile.firstName,
                lastName: profile.lastName,
                dateOfBirth: toDateInputValue(profile.dateOfBirth),
                phone: profile.phone,
                addressLine1: profile.addressLine1,
                addressLine2: profile.addressLine2 ?? "",
                city: profile.city,
                county: profile.county ?? "",
                postcode: profile.postcode,
                country: profile.country,
                marketingOptIn: profile.marketingOptIn,
              }}
            />
          </section>

          <section id="password" aria-labelledby="password-heading" className="card-surface scroll-mt-24 p-6 sm:p-8">
            <h2 id="password-heading" className="mb-6 flex items-center gap-2 text-2xl font-extrabold text-fg">
              <KeyRound className="size-6 text-brand-600 dark:text-brand-300" aria-hidden /> Password
            </h2>
            <ChangePasswordForm />
          </section>

          <section id="premium" aria-labelledby="premium-heading" className="card-surface scroll-mt-24 p-6 sm:p-8">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <h2 id="premium-heading" className="flex items-center gap-2 text-2xl font-extrabold text-fg">
                <Crown className="size-6 text-gold-600 dark:text-gold-300" aria-hidden /> Membership
              </h2>
              <Badge tone={premium ? "gold" : "brand"}>{premium ? "Premium" : "Free"}</Badge>
            </div>
            {premium ? (
              <Alert tone="success" title="You're a Premium member">
                You have access to every course.{" "}
                {profile.premiumExpiresAt
                  ? `Your Premium membership runs until ${formatDate(profile.premiumExpiresAt)}.`
                  : "Your Premium membership has no expiry date."}
              </Alert>
            ) : request?.status === "PENDING" ? (
              <Alert tone="info" title="Request pending">
                You requested Premium on {formatDate(request.createdAt)}. Our team will contact you to arrange your
                upgrade.
              </Alert>
            ) : (
              <div className="space-y-5">
                <p className="text-fg-muted">
                  Premium unlocks every course across all categories. Send us a request and our team will be in touch to
                  arrange it.
                </p>
                {request?.status === "DECLINED" && (
                  <Alert tone="warning" title="Previous request declined">
                    {request.adminNote ?? "Your last request was declined. You're welcome to send another."}
                  </Alert>
                )}
                <PremiumRequestForm />
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
