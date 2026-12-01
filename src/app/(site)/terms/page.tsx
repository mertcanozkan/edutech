import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/legal-page";
import { getFreeCourseCooldownDays, MIN_STUDENT_AGE } from "@/lib/constants";

export const metadata: Metadata = { title: "Terms of use" };

export default function TermsPage() {
  const days = getFreeCourseCooldownDays();
  return (
    <LegalPage title="Terms of use" updated="1 December 2026">
      <h2>Your account</h2>
      <p>
        You must be at least {MIN_STUDENT_AGE} years old to register. Keep your password secure and don&apos;t share your
        account. Each member is issued a unique student number, which is not transferable.
      </p>
      <h2>Free membership</h2>
      <p>
        Free members may study one course from our free collection at a time. You may switch to a different free course
        once every {days} days; switching removes access to the previous course, but your progress is retained.
      </p>
      <h2>Premium membership</h2>
      <p>
        Premium membership is granted by EduTech and gives access to every published course for the agreed period.
        Premium may be granted with or without an expiry date.
      </p>
      <h2>Acceptable use</h2>
      <p>
        Course materials are for your personal learning. You must not copy, redistribute or resell them, or attempt to
        access courses you are not entitled to.
      </p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of England and Wales.</p>
    </LegalPage>
  );
}
