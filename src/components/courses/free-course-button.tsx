"use client";

import { useActionState } from "react";
import { Gift, Repeat } from "lucide-react";
import { selectFreeCourseAction } from "@/actions/learning";
import { ConfirmAction } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { initialActionState } from "@/lib/validation/common";

export function FreeCourseButton({
  courseId,
  courseTitle,
  cooldownDays,
  currentCourseTitle,
}: {
  courseId: string;
  courseTitle: string;
  cooldownDays: number;
  /** Set when this would replace an existing free course. */
  currentCourseTitle?: string;
}) {
  const [state, action] = useActionState(selectFreeCourseAction, initialActionState);
  const switching = Boolean(currentCourseTitle);

  return (
    <div className="space-y-3">
      <ConfirmAction
        trigger={
          <>
            {switching ? <Repeat className="size-4" aria-hidden /> : <Gift className="size-4" aria-hidden />}
            {switching ? "Switch to this free course" : "Choose as my free course"}
          </>
        }
        triggerSize="lg"
        triggerClassName="w-full"
        title={switching ? "Switch your free course?" : "Choose this as your free course?"}
        description={
          switching ? (
            <>
              You&apos;ll get full access to <strong className="text-fg">{courseTitle}</strong> and lose access to{" "}
              <strong className="text-fg">{currentCourseTitle}</strong>. Your progress is saved if you switch back later.
              You won&apos;t be able to switch again for {cooldownDays} days.
            </>
          ) : (
            <>
              Free members can study one free course at a time. You&apos;ll get full access to{" "}
              <strong className="text-fg">{courseTitle}</strong>. You can switch to a different free course once every{" "}
              {cooldownDays} days.
            </>
          )
        }
      >
        {(close) => (
          <form action={action} className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <input type="hidden" name="courseId" value={courseId} />
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <SubmitButton pendingLabel="Confirming…">{switching ? "Yes, switch course" : "Yes, start this course"}</SubmitButton>
          </form>
        )}
      </ConfirmAction>
      {state.message && !state.ok && (
        <Alert tone="warning" live>
          {state.message}
        </Alert>
      )}
    </div>
  );
}
