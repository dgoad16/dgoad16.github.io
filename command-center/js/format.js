export const TZ = "America/Detroit";

export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

export function num(value) {
  return new Intl.NumberFormat("en-US").format(Math.round(Number(value) || 0));
}

export function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export function detroitDate(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function greeting(date = new Date()) {
  const hour = Number(new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hour: "numeric",
    hourCycle: "h23",
  }).format(date));
  if (hour < 12) return "Good morning, David";
  if (hour < 17) return "Good afternoon, David";
  return "Good evening, David";
}

export function longDate(date = new Date()) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

// Dates and times in data.json are already Detroit wall-clock values, so they are
// formatted as-is instead of being converted through a fixed UTC offset.
export function weekday(date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date(date + "T12:00:00Z"));
}

export function clock(date, time) {
  const [h, m] = String(time || "0:00").split(":").map(Number);
  const hour = ((h + 11) % 12) + 1;
  return `${hour}:${String(m || 0).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

export function whenLabel(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const day = detroitDate(date);
  const today = detroitDate();
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
  if (day === today) return `Today · ${time}`;
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (day === detroitDate(tomorrow)) return `Tomorrow · ${time}`;
  const pretty = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date);
  return `${pretty} · ${time}`;
}

export function age(iso) {
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms)) return "";
  const minutes = Math.round(ms / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.round(hours / 24);
  if (days === 1) return "Yesterday";
  return `${days}d`;
}

export function countdown(iso) {
  const ms = new Date(iso).getTime() - Date.now();
  const past = ms < 0;
  const span = Math.abs(ms);
  const days = Math.floor(span / 86400000);
  const hours = Math.floor((span % 86400000) / 3600000);
  const minutes = Math.floor((span % 3600000) / 60000);
  let body = `${Math.max(1, minutes)}m`;
  if (days > 0) body = `${days}d ${hours}h`;
  else if (hours > 0) body = `${hours}h ${minutes}m`;
  return { past, label: past ? `${body} overdue` : `${body} left` };
}

export function syncLabel(date, failed) {
  if (!date) return failed ? "Not synced" : "Syncing…";
  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  let base = "Last synced just now";
  if (seconds >= 45) {
    const minutes = Math.max(1, Math.round(seconds / 60));
    if (minutes < 60) base = minutes === 1 ? "Last synced 1 min ago" : `Last synced ${minutes} min ago`;
    else {
      const hours = Math.round(minutes / 60);
      base = hours === 1 ? "Last synced 1 hr ago" : `Last synced ${hours} hr ago`;
    }
  }
  return failed ? `${base} · refresh failed` : base;
}

export function signed(n) {
  const value = Number(n) || 0;
  const abs = Math.abs(value);
  const pretty = Number.isInteger(abs) ? num(abs) : abs.toFixed(1);
  return `${value >= 0 ? "+" : "−"}${pretty}`;
}

export function prose(value) {
  return esc(value).replace(/\n/g, "<br>");
}
