"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPasswordAction, loginAction, resetPasswordAction } from "@/actions/auth";
import { Alert } from "@/components/ui/alert";
import { Field, Input, describedBy } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialActionState } from "@/lib/validation/common";
import { PasswordInput } from "./password-input";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(loginAction, initialActionState);
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-5">
      {state.message && (
        <Alert tone="error" live>
          {state.message}
        </Alert>
      )}
      <input type="hidden" name="next" value={next ?? ""} />
      <Field id="email" label="Email address" error={e.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          defaultValue={state.values?.email}
          invalid={Boolean(e.email)}
          aria-describedby={describedBy("email", { error: e.email })}
          required
        />
      </Field>
      <Field id="password" label="Password" error={e.password}>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="current-password"
          invalid={Boolean(e.password)}
          aria-describedby={describedBy("password", { error: e.password })}
          required
        />
      </Field>
      <div className="flex justify-end">
        <Link href="/forgot-password" className="text-sm font-semibold text-link hover:underline">
          Forgotten your password?
        </Link>
      </div>
      <SubmitButton size="lg" className="w-full" pendingLabel="Signing in…">
        Sign in
      </SubmitButton>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPasswordAction, initialActionState);
  const e = state.errors ?? {};
  if (state.ok) {
    return (
      <Alert tone="success" title="Check your email" live>
        {state.message}
      </Alert>
    );
  }
  return (
    <form action={action} noValidate className="space-y-5">
      <Field id="email" label="Email address" error={e.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.values?.email}
          invalid={Boolean(e.email)}
          aria-describedby={describedBy("email", { error: e.email })}
        />
      </Field>
      <SubmitButton size="lg" className="w-full" pendingLabel="Sending…">
        Send reset link
      </SubmitButton>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPasswordAction, initialActionState);
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-5">
      {state.message && (
        <Alert tone="error" live>
          {state.message} <Link href="/forgot-password">Request a new link</Link>
        </Alert>
      )}
      <input type="hidden" name="token" value={token} />
      <Field id="password" label="New password" hint="At least 10 characters." error={e.password}>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          invalid={Boolean(e.password)}
          aria-describedby={describedBy("password", { hint: true, error: e.password })}
        />
      </Field>
      <Field id="confirmPassword" label="Confirm new password" error={e.confirmPassword}>
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          autoComplete="new-password"
          invalid={Boolean(e.confirmPassword)}
          aria-describedby={describedBy("confirmPassword", { error: e.confirmPassword })}
        />
      </Field>
      <SubmitButton size="lg" className="w-full" pendingLabel="Saving…">
        Set new password
      </SubmitButton>
    </form>
  );
}
