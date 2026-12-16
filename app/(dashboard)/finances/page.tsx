import { createClient } from "@/lib/supabase/server";
import { FinanceChart } from "@/components/ui/finance-chart";
import { DateRangeFilter } from "@/components/ui/date-range-filter";
import {
  formatDate,
  formatDayMonthShort,
  getDayKey,
  getDayRange,
} from "@/lib/utils/datetime";

function one<T>(value: T | T[] | null | undefined): T | undefined {
  return Array.isArray(value) ? value[0] : (value ?? undefined);
}

type SearchParams = {
  range?: string;
  from?: string;
  to?: string;
};

function isValidDayKey(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function shiftDay(dayKey: string, amount: number) {
  const date = new Date(`${dayKey}T12:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function toISO(value: Date | string) {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function getPeriod(params: SearchParams) {
  const today = getDayKey(new Date());
  let range = params.range;
  let from = today;
  let to = today;

  if (range === "today") {
    // Keep the current day.
  } else if (range === "7d") {
    from = shiftDay(today, -6);
  } else if (range === "month") {
    from = `${today.slice(0, 7)}-01`;
  } else if (
    range === "custom" &&
    isValidDayKey(params.from) &&
    isValidDayKey(params.to) &&
    params.from! <= params.to! &&
    (Date.parse(`${params.to}T00:00:00.000Z`) -
      Date.parse(`${params.from}T00:00:00.000Z`)) /
      86400000 +
      1 <=
      31
  ) {
    from = params.from!;
    to = params.to!;
  } else {
    range = "30d";
    from = shiftDay(today, -29);
  }

  if (range === "today") {
    from = today;
    to = today;
  } else if (range === "7d") {
    to = today;
  } else if (range === "30d") {
    to = today;
  } else if (range === "month") {
    to = today;
  }

  const firstDay = getDayRange(new Date(`${from}T12:00:00-03:00`));
  const lastDay = getDayRange(new Date(`${to}T12:00:00-03:00`));
  const dayKeys: string[] = [];
  for (let day = from; day <= to; day = shiftDay(day, 1)) {
    dayKeys.push(day);
  }

  return {
    range: range || "30d",
    from: range === "custom" ? from : undefined,
    to: range === "custom" ? to : undefined,
    startISO: toISO(firstDay.start),
    endISO: toISO(lastDay.end),
    dayKeys,
  };
}

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export default async function FinancesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const period = getPeriod(sp);
  const supabase = await createClient();

  const { data: completedAppts } = await supabase
    .from("appointments")
    .select(
      "final_price, price_at_time, completion_notes, completed_at, services(name), clients(name)"
    )
    .eq("status", "completed")
    .gte("completed_at", period.startISO)
    .lte("completed_at", period.endISO)
    .order("completed_at", { ascending: true });

  const data = completedAppts || [];
  const revenueByDay = new Map<string, number>();
  for (const dayKey of period.dayKeys) revenueByDay.set(dayKey, 0);

  for (const item of data) {
    if (!item.completed_at) continue;
    const dayKey = getDayKey(item.completed_at);
    revenueByDay.set(
      dayKey,
      (revenueByDay.get(dayKey) || 0) + Number(item.final_price || 0)
    );
  }

  const chartData = period.dayKeys.map((dayKey) => {
    const label = formatDayMonthShort(new Date(`${dayKey}T12:00:00-03:00`));
    return {
      date: `${label.day} ${label.month}`,
      value: revenueByDay.get(dayKey) || 0,
    };
  });

  const totalRevenue = data.reduce(
    (total, item) => total + Number(item.final_price || 0),
    0
  );
  const totalServices = data.length;
  const ticketAverage = totalServices ? totalRevenue / totalServices : 0;
  const totalDiscounts = data.reduce((total, item) => {
    if (item.price_at_time === null) return total;
    return total + Math.max(Number(item.price_at_time) - Number(item.final_price || 0), 0);
  }, 0);

  return (
    <div className="space-y-10">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-4xl font-black text-slate-900">Financeiro</h1>
        <p className="text-slate-600 italic">Resumo do período selecionado</p>
      </div>

      <DateRangeFilter
        current={{
          range: period.range,
          from: period.from,
          to: period.to,
        }}
      />

      <FinanceChart data={chartData} />

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[2rem] bg-slate-900 p-8 text-white shadow-xl">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">
            Faturamento
          </p>
          <p className="mt-1 text-4xl font-black tracking-tighter text-emerald-400">
            {currency.format(totalRevenue)}
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-6">
          <p className="text-xs text-slate-600">Ticket Médio</p>
          <p className="text-3xl font-black text-slate-900">
            {currency.format(ticketAverage)}
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-6">
          <p className="text-xs text-slate-600">Serviços</p>
          <p className="text-3xl font-black text-slate-900">{totalServices}</p>
        </div>

        <div className="rounded-2xl border bg-white p-6">
          <p className="text-xs text-slate-600">Descontos concedidos</p>
          <p className="text-3xl font-black text-slate-900">
            {currency.format(totalDiscounts)}
          </p>
        </div>
      </div>

      <section>
        <h2 className="mb-4 text-xl font-black text-slate-900">Extrato</h2>
        <div className="overflow-x-auto rounded-2xl border bg-white">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-slate-600">
              <tr className="border-b">
                <th className="p-4 text-left font-semibold">Data</th>
                <th className="p-4 text-left font-semibold">Cliente</th>
                <th className="p-4 text-left font-semibold">Serviço</th>
                <th className="p-4 text-left font-semibold">Observação</th>
                <th className="p-4 text-right font-semibold">Valor</th>
              </tr>
            </thead>
            <tbody>
              {data.length ? (
                [...data].reverse().map((item, index) => {
                  const note = item.completion_notes?.trim() || "";
                  const finalPrice = Number(item.final_price || 0);
                  const originalPrice =
                    item.price_at_time === null ? null : Number(item.price_at_time);

                  return (
                    <tr key={`${item.completed_at}-${index}`} className="border-b">
                      <td className="p-4 text-slate-600">
                        {item.completed_at ? formatDate(item.completed_at) : "—"}
                      </td>
                      <td className="p-4 font-semibold text-slate-900">
                        {one(item.clients)?.name || "—"}
                      </td>
                      <td className="p-4 text-slate-600">
                        {one(item.services)?.name || "—"}
                      </td>
                      <td
                        className="max-w-[220px] truncate p-4 text-slate-600"
                        title={note || undefined}
                      >
                        {note || "—"}
                      </td>
                      <td className="p-4 text-right font-bold text-emerald-700">
                        {currency.format(finalPrice)}
                        {originalPrice !== null && originalPrice > finalPrice && (
                          <span className="block text-xs font-normal text-slate-600">
                            de {currency.format(originalPrice)}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    Nenhum faturamento
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
