export const APP_TIMEZONE = "America/Sao_Paulo";
export const OFFSET = "-03:00";

export function parseLocalInput(value: string): Date | null {
  const withSeconds = value.length === 16 ? `${value}:00` : value;
  const parsed = new Date(`${withSeconds}${OFFSET}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatTime(d: Date | string): string {
  return new Date(d).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: APP_TIMEZONE,
  });
}

export function formatDate(d: Date | string): string {
  return new Date(d).toLocaleDateString("pt-BR", {
    timeZone: APP_TIMEZONE,
  });
}

export function formatDayMonthShort(d: Date | string): {
  day: string;
  month: string;
} {
  const parts = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    timeZone: APP_TIMEZONE,
  }).formatToParts(new Date(d));
  return {
    day: parts.find((part) => part.type === "day")?.value ?? "",
    month: parts.find((part) => part.type === "month")?.value ?? "",
  };
}

export function getMonthShort(d: Date | string): string {
  return new Date(d).toLocaleDateString("pt-BR", {
    month: "short",
    timeZone: APP_TIMEZONE,
  });
}

export function getDayOfMonth(d: Date | string): number {
  const day = new Intl.DateTimeFormat("en", {
    day: "numeric",
    timeZone: APP_TIMEZONE,
  })
    .formatToParts(new Date(d))
    .find((part) => part.type === "day")?.value;
  return Number(day);
}

export function getDayKey(d: Date | string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(d));
}

export function getDayRange(d = new Date()): { start: string; end: string } {
  const key = getDayKey(d);
  return {
    start: new Date(`${key}T00:00:00.000${OFFSET}`).toISOString(),
    end: new Date(`${key}T23:59:59.999${OFFSET}`).toISOString(),
  };
}
