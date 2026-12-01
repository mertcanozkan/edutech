import type { ComponentProps, ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const controlBase =
  "block w-full rounded-xl border bg-bg-elevated px-3.5 text-[0.95rem] text-fg shadow-xs transition-colors placeholder:text-fg-subtle focus:border-brand-500 focus:outline-3 focus:outline-offset-0 focus:outline-brand-500/30 disabled:cursor-not-allowed disabled:opacity-60";

function controlClasses(invalid?: boolean, className?: string) {
  return cn(
    controlBase,
    invalid
      ? "border-rose-600 dark:border-rose-400 focus:border-rose-600 focus:outline-rose-500/30"
      : "border-line-strong",
    className,
  );
}

interface FieldProps {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string | string[];
  required?: boolean;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}

/** Label + hint + error wrapper. Errors are linked via aria-describedby. */
export function Field({ id, label, hint, error, required, optional, className, children }: FieldProps) {
  const message = Array.isArray(error) ? error[0] : error;
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-semibold text-fg">
        {label}
        {required && (
          <span className="text-rose-700 dark:text-rose-400" aria-hidden>
            {" "}
            *
          </span>
        )}
        {optional && <span className="font-normal text-fg-subtle"> (optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-fg-muted">
          {hint}
        </p>
      )}
      {children}
      {message && (
        <p id={`${id}-error`} className="flex items-start gap-1.5 text-sm font-medium text-rose-700 dark:text-rose-400">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            <span className="sr-only">Error: </span>
            {message}
          </span>
        </p>
      )}
    </div>
  );
}

export function describedBy(id: string, opts: { hint?: unknown; error?: unknown }) {
  const ids = [opts.hint ? `${id}-hint` : null, opts.error ? `${id}-error` : null].filter(Boolean);
  return ids.length ? ids.join(" ") : undefined;
}

type InputProps = ComponentProps<"input"> & { invalid?: boolean };

export function Input({ className, invalid, ...props }: InputProps) {
  return (
    <input
      className={controlClasses(invalid, cn("h-12", className))}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

type SelectProps = ComponentProps<"select"> & { invalid?: boolean };

export function Select({ className, invalid, children, ...props }: SelectProps) {
  return (
    <select
      className={controlClasses(invalid, cn("h-12 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 20 20%22 fill=%22%235b6582%22><path d=%22M5.23 7.21a.75.75 0 011.06.02L10 11.06l3.71-3.83a.75.75 0 111.08 1.04l-4.25 4.39a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z%22/></svg>')] bg-[length:1.25rem] bg-[right_0.75rem_center] bg-no-repeat pr-10", className))}
      aria-invalid={invalid || undefined}
      {...props}
    >
      {children}
    </select>
  );
}

type TextareaProps = ComponentProps<"textarea"> & { invalid?: boolean };

export function Textarea({ className, invalid, ...props }: TextareaProps) {
  return (
    <textarea
      className={controlClasses(invalid, cn("min-h-28 py-3", className))}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

type CheckboxProps = Omit<ComponentProps<"input">, "type"> & {
  label: ReactNode;
  description?: ReactNode;
  error?: string | string[];
};

export function Checkbox({ id, label, description, error, className, ...props }: CheckboxProps) {
  const message = Array.isArray(error) ? error[0] : error;
  const describedIds = [description ? `${id}-desc` : null, message ? `${id}-error` : null]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          className="mt-0.5 size-5 shrink-0 cursor-pointer rounded-md border-line-strong accent-brand-600"
          aria-invalid={message ? true : undefined}
          aria-describedby={describedIds || undefined}
          {...props}
        />
        <div className="text-sm">
          <label htmlFor={id} className="cursor-pointer font-medium text-fg">
            {label}
          </label>
          {description && (
            <p id={`${id}-desc`} className="mt-0.5 text-fg-muted">
              {description}
            </p>
          )}
        </div>
      </div>
      {message && (
        <p id={`${id}-error`} className="flex items-start gap-1.5 pl-8 text-sm font-medium text-rose-700 dark:text-rose-400">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            <span className="sr-only">Error: </span>
            {message}
          </span>
        </p>
      )}
    </div>
  );
}
