"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

/**
 * Submit button for admin forms: while the form is saving it shows a spinner and
 * "Saving…", and it is disabled, so a slow server can't lead to double saves.
 */
export default function SubmitButton({
  children,
  pendingText = "Saving…",
  className = "adm-btn",
  disabled = false,
}: {
  children: React.ReactNode;
  pendingText?: string;
  className?: string;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={disabled || pending} aria-busy={pending} className={className}>
      {pending ? (
        <>
          <Loader2 size={16} className="animate-spin" /> {pendingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}
