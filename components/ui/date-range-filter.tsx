"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { getDayKey } from "@/lib/utils/datetime";

interface DateRangeFilterProps {
  current: { range: string; from?: string; to?: string };
}

const ranges = [
  { label: "Hoje", value: "today" },
  { label: "7 dias", value: "7d" },
  { label: "30 dias", value: "30d" },
  { label: "Este mês", value: "month" },
  { label: "Personalizado", value: "custom" },
];

export function DateRangeFilter({ current }: DateRangeFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [from, setFrom] = useState(current.from || "");
  const [to, setTo] = useState(current.to || "");

  useEffect(() => {
    setFrom(current.from || "");
    setTo(current.to || "");
  }, [current.from, current.to]);

  function pushRange(range: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("range", range);
    if (range !== "custom") {
      params.delete("from");
      params.delete("to");
    } else {
      const today = getDayKey(new Date());
      const defaultStart = new Date(`${today}T12:00:00.000Z`);
      defaultStart.setUTCDate(defaultStart.getUTCDate() - 29);
      const initialFrom = current.from || defaultStart.toISOString().slice(0, 10);
      const initialTo = current.to || today;
      setFrom(initialFrom);
      setTo(initialTo);
      params.set("from", initialFrom);
      params.set("to", initialTo);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  function applyCustomRange() {
    const validDate = (value: string) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      const date = new Date(`${value}T00:00:00.000Z`);
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    };

    if (!validDate(from) || !validDate(to) || from > to) {
      toast.error("Escolha um período de até 31 dias.");
      return;
    }

    const days =
      (Date.parse(`${to}T00:00:00.000Z`) -
        Date.parse(`${from}T00:00:00.000Z`)) /
        86400000 +
      1;
    if (days > 31) {
      toast.error("Escolha um período de até 31 dias.");
      return;
    }

    const params = new URLSearchParams(searchParams.toString());
    params.set("range", "custom");
    params.set("from", from);
    params.set("to", to);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {ranges.map(({ label, value }) => {
          const active = current.range === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => pushRange(value)}
              className={`rounded-lg border px-4 py-2 text-sm font-medium ${
                active
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {current.range === "custom" && (
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm text-slate-600">
            De
            <input
              type="date"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-600">
            Até
            <input
              type="date"
              value={to}
              onChange={(event) => setTo(event.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900"
            />
          </label>
          <button
            type="button"
            onClick={applyCustomRange}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Aplicar
          </button>
        </div>
      )}
    </div>
  );
}
