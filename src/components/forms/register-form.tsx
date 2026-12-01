"use client";

import Link from "next/link";
import { useActionState, useRef, useState, type ChangeEvent } from "react";
import { ArrowLeft, ArrowRight, Check, Pencil } from "lucide-react";
import { registerAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, describedBy } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { COUNTRIES, MIN_STUDENT_AGE, TITLES } from "@/lib/constants";
import { REGISTER_STEPS } from "@/lib/validation/auth";
import { initialActionState, zodFieldErrors, type FieldErrors } from "@/lib/validation/common";
import { cn, formatDate } from "@/lib/utils";
import { ErrorSummary } from "./error-summary";
import { PasswordInput } from "./password-input";

const LABELS: Record<string, string> = {
  email: "Email address",
  password: "Password",
  confirmPassword: "Confirm password",
  title: "Title",
  firstName: "First name",
  lastName: "Last name",
  dateOfBirth: "Date of birth",
  phone: "Phone number",
  addressLine1: "Address line 1",
  addressLine2: "Address line 2",
  city: "Town or city",
  county: "County",
  postcode: "Postcode",
  country: "Country",
  acceptTerms: "Terms and privacy",
  marketingOptIn: "Marketing emails",
};

type Values = Record<string, string | boolean>;

const INITIAL: Values = {
  email: "",
  password: "",
  confirmPassword: "",
  title: "",
  firstName: "",
  lastName: "",
  dateOfBirth: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  county: "",
  postcode: "",
  country: "United Kingdom",
  acceptTerms: false,
  marketingOptIn: false,
};

function stepForField(field: string): number {
  const idx = REGISTER_STEPS.findIndex((s) => (s.fields as readonly string[]).includes(field));
  return idx === -1 ? 0 : idx;
}

export function RegisterForm() {
  const [state, formAction] = useActionState(registerAction, initialActionState);
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>(INITIAL);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [handledState, setHandledState] = useState(state);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // When the server returns errors, jump to the first step that has one.
  if (state !== handledState) {
    setHandledState(state);
    if (state.errors && Object.keys(state.errors).length) {
      setErrors(state.errors);
      const first = Math.min(...Object.keys(state.errors).map(stepForField));
      setStep(first);
    }
  }

  const current = REGISTER_STEPS[step];
  const isLast = step === REGISTER_STEPS.length - 1;

  function onChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, type } = e.target;
    const value = type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((errs) => ({ ...errs, [name]: undefined }));
  }

  function validateStep(index: number): boolean {
    const s = REGISTER_STEPS[index];
    const subset = Object.fromEntries(s.fields.map((f) => [f, values[f]]));
    const result = s.schema.safeParse(subset);
    if (result.success) {
      setErrors({});
      return true;
    }
    setErrors(zodFieldErrors(result.error));
    return false;
  }

  function goTo(index: number) {
    setStep(index);
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  function next() {
    if (validateStep(step)) goTo(step + 1);
  }

  const fieldProps = (name: string, hint?: string) => ({
    id: name,
    name,
    value: String(values[name] ?? ""),
    onChange,
    invalid: Boolean(errors[name]?.length),
    "aria-describedby": describedBy(name, { hint, error: errors[name]?.length }),
  });

  const stepErrors = Object.fromEntries(
    Object.entries(errors).filter(([k, v]) => v?.length && (current.fields as readonly string[]).includes(k)),
  );

  return (
    <div>
      {/* Stepper */}
      <nav aria-label="Registration progress" className="mb-8">
        <ol className="grid grid-cols-4 gap-2">
          {REGISTER_STEPS.map((s, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <li key={s.id} aria-current={active ? "step" : undefined}>
                <div className={cn("h-1.5 rounded-full", done || active ? "bg-brand-gradient" : "bg-bg-subtle ring-1 ring-inset ring-line")} />
                <div className="mt-2 flex items-center gap-1.5">
                  <span
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full text-[0.7rem] font-bold",
                      done && "bg-brand-600 text-white",
                      active && "bg-brand-100 text-brand-800 ring-2 ring-brand-600 dark:bg-brand-950 dark:text-brand-200",
                      !done && !active && "bg-bg-subtle text-fg-subtle",
                    )}
                    aria-hidden
                  >
                    {done ? <Check className="size-3" /> : i + 1}
                  </span>
                  <span className={cn("hidden truncate text-xs font-semibold sm:block", active ? "text-fg" : "text-fg-subtle")}>
                    {s.title}
                  </span>
                  <span className="sr-only">
                    Step {i + 1} of {REGISTER_STEPS.length}: {s.title}
                    {done ? " (completed)" : active ? " (current)" : ""}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </nav>

      <form
        action={formAction}
        noValidate
        onSubmit={(e) => {
          if (!isLast) {
            e.preventDefault();
            next();
            return;
          }
          if (!validateStep(step)) e.preventDefault();
        }}
        className="space-y-6"
      >
        <div>
          <p className="text-sm font-semibold text-brand-700 dark:text-brand-300">
            Step {step + 1} of {REGISTER_STEPS.length}
          </p>
          <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-2xl font-extrabold text-fg outline-none">
            {current.title}
          </h2>
          <p className="mt-1 text-sm text-fg-muted">{current.description}</p>
        </div>

        {state.message && !state.ok && !Object.keys(stepErrors).length && (
          <Alert tone="error" live>
            {state.message}
          </Alert>
        )}
        <ErrorSummary errors={stepErrors} labels={LABELS} />

        {/* Step 1 — Account */}
        <fieldset hidden={step !== 0} className="space-y-5">
          <legend className="sr-only">Account details</legend>
          <Field id="email" label="Email address" required error={errors.email}>
            <Input {...fieldProps("email")} type="email" autoComplete="email" inputMode="email" spellCheck={false} />
          </Field>
          <Field
            id="password"
            label="Create a password"
            hint="At least 10 characters. A memorable phrase of three random words works well."
            required
            error={errors.password}
          >
            <PasswordInput
              {...fieldProps("password", "hint")}
              autoComplete="new-password"
            />
          </Field>
          <Field id="confirmPassword" label="Confirm password" required error={errors.confirmPassword}>
            <PasswordInput {...fieldProps("confirmPassword")} autoComplete="new-password" />
          </Field>
        </fieldset>

        {/* Step 2 — Personal */}
        <fieldset hidden={step !== 1} className="space-y-5">
          <legend className="sr-only">Personal details</legend>
          <div className="grid gap-5 sm:grid-cols-[8rem_1fr]">
            <Field id="title" label="Title" optional error={errors.title}>
              <Select {...fieldProps("title")} autoComplete="honorific-prefix">
                <option value="">—</option>
                {TITLES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </Field>
            <Field id="firstName" label="First name" required error={errors.firstName}>
              <Input {...fieldProps("firstName")} autoComplete="given-name" />
            </Field>
          </div>
          <Field id="lastName" label="Last name" required error={errors.lastName}>
            <Input {...fieldProps("lastName")} autoComplete="family-name" />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              id="dateOfBirth"
              label="Date of birth"
              hint={`You must be ${MIN_STUDENT_AGE} or over.`}
              required
              error={errors.dateOfBirth}
            >
              <Input {...fieldProps("dateOfBirth", "hint")} type="date" autoComplete="bday" max={new Date().toISOString().slice(0, 10)} />
            </Field>
            <Field id="phone" label="Phone number" hint="e.g. 07700 900 982" required error={errors.phone}>
              <Input {...fieldProps("phone", "hint")} type="tel" autoComplete="tel" inputMode="tel" />
            </Field>
          </div>
        </fieldset>

        {/* Step 3 — Address */}
        <fieldset hidden={step !== 2} className="space-y-5">
          <legend className="sr-only">Address</legend>
          <Field id="addressLine1" label="Address line 1" required error={errors.addressLine1}>
            <Input {...fieldProps("addressLine1")} autoComplete="address-line1" />
          </Field>
          <Field id="addressLine2" label="Address line 2" optional error={errors.addressLine2}>
            <Input {...fieldProps("addressLine2")} autoComplete="address-line2" />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="city" label="Town or city" required error={errors.city}>
              <Input {...fieldProps("city")} autoComplete="address-level2" />
            </Field>
            <Field id="county" label="County" optional error={errors.county}>
              <Input {...fieldProps("county")} autoComplete="address-level1" />
            </Field>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="postcode" label="Postcode" required error={errors.postcode}>
              <Input {...fieldProps("postcode")} autoComplete="postal-code" className="uppercase" />
            </Field>
            <Field id="country" label="Country" required error={errors.country}>
              <Select {...fieldProps("country")} autoComplete="country-name">
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </fieldset>

        {/* Step 4 — Review */}
        <fieldset hidden={step !== 3} className="space-y-6">
          <legend className="sr-only">Review and consent</legend>
          <ReviewSection title="Account" onEdit={() => goTo(0)}>
            <ReviewRow label="Email" value={String(values.email)} />
            <ReviewRow label="Password" value="••••••••••" />
          </ReviewSection>
          <ReviewSection title="Personal details" onEdit={() => goTo(1)}>
            <ReviewRow
              label="Name"
              value={[values.title, values.firstName, values.lastName].filter(Boolean).join(" ")}
            />
            <ReviewRow
              label="Date of birth"
              value={values.dateOfBirth ? formatDate(`${values.dateOfBirth}T12:00:00Z`) : "—"}
            />
            <ReviewRow label="Phone" value={String(values.phone)} />
          </ReviewSection>
          <ReviewSection title="Address" onEdit={() => goTo(2)}>
            <ReviewRow
              label="Address"
              value={[values.addressLine1, values.addressLine2, values.city, values.county, String(values.postcode).toUpperCase(), values.country]
                .filter(Boolean)
                .join(", ")}
            />
          </ReviewSection>

          <div className="space-y-4 rounded-2xl border border-line bg-bg-elevated p-5">
            <Checkbox
              id="acceptTerms"
              name="acceptTerms"
              checked={Boolean(values.acceptTerms)}
              onChange={onChange}
              error={errors.acceptTerms}
              label={
                <>
                  I agree to the{" "}
                  <Link href="/terms" className="link" target="_blank">
                    terms of use
                  </Link>{" "}
                  and have read the{" "}
                  <Link href="/privacy" className="link" target="_blank">
                    privacy notice
                  </Link>
                  <span className="text-rose-700 dark:text-rose-400" aria-hidden>
                    {" "}
                    *
                  </span>
                </>
              }
            />
            <Checkbox
              id="marketingOptIn"
              name="marketingOptIn"
              checked={Boolean(values.marketingOptIn)}
              onChange={onChange}
              label="Send me news about new courses and offers"
              description="Optional. You can unsubscribe at any time."
            />
          </div>
          <p className="text-sm text-fg-muted">
            When you create your account, we&apos;ll issue your unique six-digit <strong>student number</strong> straight away.
          </p>
        </fieldset>

        <div className="flex items-center justify-between gap-3 pt-2">
          {step > 0 ? (
            <Button variant="ghost" onClick={() => goTo(step - 1)}>
              <ArrowLeft className="size-4" aria-hidden /> Back
            </Button>
          ) : (
            <span />
          )}
          {isLast ? (
            <SubmitButton size="lg" pendingLabel="Creating your account…">
              Create my account
            </SubmitButton>
          ) : (
            <Button size="lg" onClick={next}>
              Continue <ArrowRight className="size-4" aria-hidden />
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

function ReviewSection({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-bg-elevated p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-base font-bold text-fg">{title}</h3>
        <button type="button" onClick={onEdit} className="inline-flex items-center gap-1 text-sm font-semibold text-link hover:underline">
          <Pencil className="size-3.5" aria-hidden /> Change<span className="sr-only"> {title.toLowerCase()}</span>
        </button>
      </div>
      <dl className="space-y-2 text-sm">{children}</dl>
    </section>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-3">
      <dt className="text-fg-muted">{label}</dt>
      <dd className="break-words font-medium text-fg">{value || "—"}</dd>
    </div>
  );
}
