import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/legal-page";

export const metadata: Metadata = { title: "Accessibility statement" };

export default function AccessibilityPage() {
  return (
    <LegalPage title="Accessibility statement" updated="1 December 2026">
      <p>
        We want everyone to be able to use EduTech. This website is designed to meet the Web Content Accessibility
        Guidelines (WCAG) 2.2 at level AA.
      </p>
      <h2>What you can expect</h2>
      <ul>
        <li>Navigate the whole site using only a keyboard, with clearly visible focus indicators.</li>
        <li>Use a screen reader: pages use semantic headings, landmarks and labelled form fields.</li>
        <li>Zoom text up to 400% without content being cut off.</li>
        <li>Choose a light or dark colour theme; text meets minimum contrast ratios in both.</li>
        <li>Animations are reduced if your device is set to prefer reduced motion.</li>
        <li>Form errors are summarised at the top of the form and linked to each field.</li>
      </ul>
      <h2>Testing</h2>
      <p>
        Pages are tested automatically with axe-core as part of our end-to-end test suite, and manually with keyboard
        navigation.
      </p>
      <h2>Feedback</h2>
      <p>
        If you find a problem, please email <a href="mailto:accessibility@edutech.local">accessibility@edutech.local</a>{" "}
        and we&apos;ll respond within five working days.
      </p>
    </LegalPage>
  );
}
