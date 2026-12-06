"use client";

import { useTransition } from "react";
import { toast } from "sonner";

interface ActionButtonProps {
  action: (id: string, ...args: any[]) => Promise<any>;
  id: string;
  args?: any[];
  icon: string;
  className: string;
  confirmMessage?: string;
  successMessage?: string;
}

export function ActionButton({
  action,
  id,
  args = [],
  icon,
  className,
  confirmMessage,
  successMessage,
}: ActionButtonProps) {
  let [isPending, startTransition] = useTransition();

  return (
    <button
      disabled={isPending}
      onClick={() => {
        if (confirmMessage && !window.confirm(confirmMessage)) return;

        startTransition(async () => {
          try {
            const res = await action(id, ...args);
            if (res?.error) {
              toast.error(res.error);
            } else if (successMessage) {
              toast.success(successMessage);
            }
          } catch {
            toast.error("Erro inesperado.");
          }
        });
      }}
      className={`${className} ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      {isPending ? "..." : icon}
    </button>
  );
}
