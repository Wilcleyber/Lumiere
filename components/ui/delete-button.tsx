"use client";

import { useTransition } from "react";
import { toast } from "sonner";

interface DeleteButtonProps {
  action: (id: string) => Promise<any>;
  id: string;
  label: string;
  confirmMessage: string;
  successMessage: string;
  className: string;
}

export function DeleteButton({
  action,
  id,
  label,
  confirmMessage,
  successMessage,
  className,
}: DeleteButtonProps) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (!window.confirm(confirmMessage)) return;

        startTransition(async () => {
          const res = await action(id);
          if (res?.error) toast.error(res.error);
          else toast.success(successMessage);
        });
      }}
      className={`${className} ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      {isPending ? "..." : label}
    </button>
  );
}
