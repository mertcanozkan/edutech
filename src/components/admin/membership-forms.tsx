"use client";

import { useActionState, useState } from "react";
import { Crown } from "lucide-react";
import { grantPremiumAction } from "@/actions/admin";
import { Alert } from "@/components/ui/alert";
import { Field, Input, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionState } from "@/lib/validation/common";

export function GrantPremiumForm({
  studentId,
  isPremium,
  redirectTo,
}: {
  studentId: string;
  isPremium: boolean;
  /** Admin path to return to after a successful grant. */
  redirectTo?: string;
}) {
  const [state, action] = useActionState(grantPremiumAction, initialActionState);
  const [minDate] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const e = state.errors ?? {};
  const uid = studentId.slice(-6);
  return (
    <form action={action} className="space-y-4">
      {state.ok && state.message && (
        <Alert tone="success" live>
          {state.message}
        </Alert>
      )}
      <input type="hidden" name="studentId" value={studentId} />
      {redirectTo && <input type="hidden" name="redirectTo" value={redirectTo} />}
      <Field
        id={`expiresAt-${uid}`}
        label="Premium expiry date"
        optional
        hint="Leave blank for Premium with no expiry."
        error={e.expiresAt}
      >
        <Input
          id={`expiresAt-${uid}`}
          name="expiresAt"
          type="date"
          min={minDate}
          aria-describedby={`expiresAt-${uid}-hint`}
          invalid={Boolean(e.expiresAt)}
        />
      </Field>
      <Field id={`note-${uid}`} label="Internal note" optional hint="e.g. invoice reference" error={e.note}>
        <Textarea id={`note-${uid}`} name="note" className="min-h-20" maxLength={500} aria-describedby={`note-${uid}-hint`} />
      </Field>
      <SubmitButton variant="premium" pendingLabel="Saving…">
        <Crown className="size-4" aria-hidden />
        {isPremium ? "Update Premium" : "Grant Premium"}
      </SubmitButton>
    </form>
  );
}
