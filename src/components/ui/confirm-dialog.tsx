"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

/**
 * Accessible modal built on the native <dialog> element (focus trapping,
 * Esc to close and inert background are provided by the browser).
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn(
        "m-auto w-[min(32rem,calc(100vw-2rem))] rounded-3xl border border-line bg-bg-elevated p-0 text-fg shadow-lift backdrop:bg-ink-950/60 backdrop:backdrop-blur-sm",
        className,
      )}
    >
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-xl font-bold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="-m-2 rounded-lg p-2 text-fg-muted hover:bg-bg-subtle hover:text-fg"
          >
            <X className="size-5" aria-hidden />
            <span className="sr-only">Close</span>
          </button>
        </div>
        {description && (
          <div id={descId} className="mt-2 text-sm leading-relaxed text-fg-muted">
            {description}
          </div>
        )}
        <div className="mt-6">{children}</div>
      </div>
    </dialog>
  );
}

/** A trigger button that opens a confirmation modal wrapping a form. */
export function ConfirmAction({
  trigger,
  triggerVariant = "primary",
  triggerSize = "md",
  triggerClassName,
  title,
  description,
  children,
}: {
  trigger: ReactNode;
  triggerVariant?: "primary" | "secondary" | "premium" | "danger" | "ghost";
  triggerSize?: "sm" | "md" | "lg";
  triggerClassName?: string;
  title: ReactNode;
  description?: ReactNode;
  /** Render-prop receives `close` to dismiss after submit. */
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant={triggerVariant}
        size={triggerSize}
        className={triggerClassName}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        {trigger}
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title={title} description={description}>
        {children(() => setOpen(false))}
      </Modal>
    </>
  );
}
