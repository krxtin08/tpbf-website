const TZ = "Asia/Manila";

export function formatDate(d: Date | string) {
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: TZ,
    weekday: "long",
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(new Date(d));
}

export function formatShortDate(d: Date | string) {
  return new Intl.DateTimeFormat("en-PH", { timeZone: TZ, month: "short", day: "numeric", year: "numeric" }).format(new Date(d));
}

export function formatTimeRange(start: Date | string, end: Date | string) {
  const t = new Intl.DateTimeFormat("en-PH", { timeZone: TZ, hour: "numeric", minute: "2-digit" });
  const s = new Date(start);
  const e = new Date(end);
  const spanMinutes = (e.getTime() - s.getTime()) / 60000;
  if (spanMinutes >= 23 * 60) return "All day";
  return `${t.format(s)} – ${t.format(e)}`;
}

/** Converts a Date to the value a <input type="datetime-local"> expects, in Manila time. */
export function toManilaInput(d: Date | string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(d));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/** Reads a datetime-local value as Manila time (UTC+8, no daylight saving). */
export function fromManilaInput(v: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return null;
  const d = new Date(`${v}:00+08:00`);
  return isNaN(d.getTime()) ? null : d;
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function msg(path: string, key: "error" | "notice", text: string) {
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}${key}=${encodeURIComponent(text)}`;
}

export function safeNext(next: unknown, fallback = "/account") {
  const n = typeof next === "string" ? next : "";
  return n.startsWith("/") && !n.startsWith("//") ? n : fallback;
}
