"use client";

import { useActionState } from "react";
import { changePasswordAction, updateProfileAction } from "@/actions/account";
import { requestPremiumAction } from "@/actions/learning";
import { Alert } from "@/components/ui/alert";
import { Checkbox, Field, Input, Select, Textarea, describedBy } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { COUNTRIES, TITLES } from "@/lib/constants";
import { initialActionState } from "@/lib/validation/common";
import { ErrorSummary } from "./error-summary";
import { PasswordInput } from "./password-input";

export interface ProfileDefaults {
  title: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  county: string;
  postcode: string;
  country: string;
  marketingOptIn: boolean;
}

const LABELS: Record<string, string> = {
  firstName: "First name",
  lastName: "Last name",
  dateOfBirth: "Date of birth",
  phone: "Phone number",
  addressLine1: "Address line 1",
  city: "Town or city",
  postcode: "Postcode",
  country: "Country",
};

export function ProfileForm({ defaults }: { defaults: ProfileDefaults }) {
  const [state, action] = useActionState(updateProfileAction, initialActionState);
  const e = state.errors ?? {};
  const v = (k: keyof ProfileDefaults) => (state.values?.[k] ?? String(defaults[k] ?? "")) as string;
  const field = (name: string) => ({
    id: name,
    name,
    invalid: Boolean(e[name]),
    "aria-describedby": describedBy(name, { error: e[name] }),
  });

  return (
    <form action={action} noValidate className="space-y-5">
      {state.ok && state.message && (
        <Alert tone="success" live>
          {state.message}
        </Alert>
      )}
      <ErrorSummary errors={e} labels={LABELS} />
      <div className="grid gap-5 sm:grid-cols-[8rem_1fr_1fr]">
        <Field id="title" label="Title" optional>
          <Select {...field("title")} defaultValue={v("title")} autoComplete="honorific-prefix">
            <option value="">—</option>
            {TITLES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
        </Field>
        <Field id="firstName" label="First name" required error={e.firstName}>
          <Input {...field("firstName")} defaultValue={v("firstName")} autoComplete="given-name" />
        </Field>
        <Field id="lastName" label="Last name" required error={e.lastName}>
          <Input {...field("lastName")} defaultValue={v("lastName")} autoComplete="family-name" />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="dateOfBirth" label="Date of birth" required error={e.dateOfBirth}>
          <Input {...field("dateOfBirth")} type="date" defaultValue={v("dateOfBirth")} autoComplete="bday" />
        </Field>
        <Field id="phone" label="Phone number" required error={e.phone}>
          <Input {...field("phone")} type="tel" defaultValue={v("phone")} autoComplete="tel" />
        </Field>
      </div>
      <Field id="addressLine1" label="Address line 1" required error={e.addressLine1}>
        <Input {...field("addressLine1")} defaultValue={v("addressLine1")} autoComplete="address-line1" />
      </Field>
      <Field id="addressLine2" label="Address line 2" optional>
        <Input {...field("addressLine2")} defaultValue={v("addressLine2")} autoComplete="address-line2" />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="city" label="Town or city" required error={e.city}>
          <Input {...field("city")} defaultValue={v("city")} autoComplete="address-level2" />
        </Field>
        <Field id="county" label="County" optional>
          <Input {...field("county")} defaultValue={v("county")} autoComplete="address-level1" />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="postcode" label="Postcode" required error={e.postcode}>
          <Input {...field("postcode")} defaultValue={v("postcode")} autoComplete="postal-code" className="uppercase" />
        </Field>
        <Field id="country" label="Country" required error={e.country}>
          <Select {...field("country")} defaultValue={v("country")} autoComplete="country-name">
            {COUNTRIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Field>
      </div>
      <Checkbox
        id="marketingOptIn"
        name="marketingOptIn"
        defaultChecked={state.values ? state.values.marketingOptIn === "on" : defaults.marketingOptIn}
        label="Send me news about new courses and offers"
      />
      <SubmitButton pendingLabel="Saving…">Save changes</SubmitButton>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action] = useActionState(changePasswordAction, initialActionState);
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-5">
      {state.ok && state.message && (
        <Alert tone="success" live>
          {state.message}
        </Alert>
      )}
      <Field id="currentPassword" label="Current password" error={e.currentPassword}>
        <PasswordInput
          id="currentPassword"
          name="currentPassword"
          autoComplete="current-password"
          invalid={Boolean(e.currentPassword)}
          aria-describedby={describedBy("currentPassword", { error: e.currentPassword })}
        />
      </Field>
      <Field id="newPassword" label="New password" hint="At least 10 characters." error={e.newPassword}>
        <PasswordInput
          id="newPassword"
          name="newPassword"
          autoComplete="new-password"
          invalid={Boolean(e.newPassword)}
          aria-describedby={describedBy("newPassword", { hint: true, error: e.newPassword })}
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
      <SubmitButton variant="secondary" pendingLabel="Updating…">
        Change password
      </SubmitButton>
    </form>
  );
}

export function PremiumRequestForm() {
  const [state, action] = useActionState(requestPremiumAction, initialActionState);
  if (state.ok) {
    return (
      <Alert tone="success" title="Request sent" live>
        {state.message}
      </Alert>
    );
  }
  return (
    <form action={action} className="space-y-4">
      {state.message && (
        <Alert tone="warning" live>
          {state.message}
        </Alert>
      )}
      <Field
        id="message"
        label="Message to our team"
        optional
        hint="Tell us anything useful, e.g. the best time to contact you."
        error={state.errors?.message}
      >
        <Textarea id="message" name="message" maxLength={1000} aria-describedby="message-hint" />
      </Field>
      <SubmitButton variant="premium" pendingLabel="Sending…">
        Send Premium request
      </SubmitButton>
    </form>
  );
}
