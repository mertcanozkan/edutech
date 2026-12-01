import type { ReactNode } from "react";
import { PageHero } from "./page-hero";
import { Alert } from "@/components/ui/alert";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <PageHero eyebrow="Legal" title={title} description={`Last updated ${updated}`} />
      <div className="container-page py-12">
        <div className="mx-auto max-w-3xl space-y-8">
          <Alert tone="warning" title="Template text">
            This page is placeholder content for development. Have it reviewed by a qualified professional before going
            live.
          </Alert>
          <div className="prose prose-slate max-w-none dark:prose-invert prose-headings:font-display prose-a:text-link">
            {children}
          </div>
        </div>
      </div>
    </>
  );
}
