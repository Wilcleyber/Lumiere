"use client";

import { updateClinicHoursAction } from "@/lib/actions/clinic";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

type ClinicHoursFormProps = {
  clinic: {
    open_time: string;
    close_time: string;
    work_days: number[];
    slot_minutes: number;
  };
};

const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export default function ClinicHoursForm({ clinic }: ClinicHoursFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);

    try {
      const formData = new FormData(event.currentTarget);
      const result = await updateClinicHoursAction(formData);
      if ("error" in result) {
        toast.error(result.error);
      } else {
        toast.success("Horário de funcionamento salvo!");
      }
    } catch {
      toast.error("Não foi possível salvar o horário de funcionamento.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <fieldset>
        <legend className="text-sm font-bold text-slate-700 mb-3">Dias de funcionamento</legend>
        <div className="flex flex-wrap gap-3">
          {weekDays.map((day, value) => (
            <label key={day} className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                name="work_days"
                value={value}
                defaultChecked={clinic.work_days.includes(value)}
                className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
              />
              {day}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-bold text-slate-700">
          Abertura
          <input
            type="time"
            name="open_time"
            defaultValue={clinic.open_time}
            required
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none focus:border-slate-400"
          />
        </label>
        <label className="block text-sm font-bold text-slate-700">
          Fechamento
          <input
            type="time"
            name="close_time"
            defaultValue={clinic.close_time}
            required
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none focus:border-slate-400"
          />
        </label>
      </div>

      <label className="block text-sm font-bold text-slate-700">
        Intervalo entre horários
        <select
          name="slot_minutes"
          defaultValue={clinic.slot_minutes}
          className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none focus:border-slate-400 sm:max-w-xs"
        >
          <option value={15}>15 minutos</option>
          <option value={30}>30 minutos</option>
          <option value={60}>60 minutos</option>
        </select>
        <p className="text-xs text-slate-600">
          Define de quanto em quanto tempo a Luna oferece horários de início (ex.: 30 min → 09:00, 09:30, 10:00). A duração de cada atendimento é definida em Serviços.
        </p>
      </label>

      <button
        type="submit"
        disabled={isLoading}
        className="rounded-xl bg-slate-900 px-6 py-3 font-bold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? "Salvando..." : "Salvar horário"}
      </button>
    </form>
  );
}
