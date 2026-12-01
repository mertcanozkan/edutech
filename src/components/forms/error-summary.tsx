"use client";

import { useEffect, useRef } from "react";
import type { FieldErrors } from "@/lib/validation/common";

/**
 * GOV.UK-style error summary: receives focus when it appears and links to
 * each invalid field.
 */
export function ErrorSummary({
  errors,
  labels,
  message = "There is a problem",
}: {
  errors: FieldErrors | undefined;
  labels: Record<string, string>;
  message?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const entries = Object.entries(errors ?? {}).filter(([, v]) => v && v.length);

  const key = entries.map(([k]) => k).join(",");
  useEffect(() => {
    if (key) ref.current?.focus();
  }, [key]);

  if (!entries.length) return null;
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      aria-labelledby="error-summary-title"
      className="rounded-2xl border-2 border-rose-600 bg-rose-50 p-4 dark:border-rose-400 dark:bg-rose-400/10"
    >
      <h2 id="error-summary-title" className="text-base font-bold text-rose-900 dark:text-rose-100">
        {message}
      </h2>
      <ul className="mt-2 space-y-1 text-sm">
        {entries.map(([field, msgs]) => (
          <li key={field}>
            <a
              href={`#${field}`}
              className="font-semibold text-rose-800 underline underline-offset-2 dark:text-rose-200"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(field)?.focus();
              }}
            >
              {labels[field] ? `${labels[field]}: ` : ""}
              {msgs![0]}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
