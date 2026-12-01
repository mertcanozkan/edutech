import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/legal-page";

export const metadata: Metadata = { title: "Privacy notice" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy notice" updated="1 December 2026">
      <p>
        This notice explains how EduTech Learning Ltd (“we”, “us”) collects and uses your personal data when you use
        this website, in line with the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>Account details: email address and a securely hashed password.</li>
        <li>Personal details: title, name, date of birth and phone number.</li>
        <li>Address details: address, town or city, county, postcode and country.</li>
        <li>Learning data: your student number, membership, chosen courses and lesson progress.</li>
        <li>Your marketing preference (we only send marketing emails if you opt in).</li>
      </ul>
      <h2>Why we use it</h2>
      <p>
        We use your data to create and manage your student account (contract), to provide and improve our courses
        (legitimate interests), to keep the service secure (legitimate interests), and to send marketing emails only with
        your consent.
      </p>
      <h2>How long we keep it</h2>
      <p>We keep your account data while your account is active and for up to six years afterwards for legal purposes.</p>
      <h2>Your rights</h2>
      <p>
        You can ask to access, correct, delete or export your data, object to processing, or withdraw consent at any time
        by emailing <a href="mailto:privacy@edutech.local">privacy@edutech.local</a>. You can also complain to the
        Information Commissioner&apos;s Office (ICO).
      </p>
      <h2>Cookies</h2>
      <p>
        We use one strictly necessary cookie to keep you signed in, and store your colour theme preference in your
        browser. We do not use advertising or tracking cookies.
      </p>
    </LegalPage>
  );
}
