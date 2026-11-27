const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });
const monthYear = new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" });

const toDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatDate = (value) => (toDate(value) ? dateFormat.format(toDate(value)) : "");
export const formatMonthYear = (value) => (toDate(value) ? monthYear.format(toDate(value)) : "");

export function relativeDate(value) {
  const date = toDate(value);
  if (!date) return "";
  const minutes = Math.round((Date.now() - date.getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m`;
  if (minutes < 60 * 24) return `${Math.round(minutes / 60)}h`;
  if (minutes < 60 * 24 * 7) return `${Math.round(minutes / 1440)}d`;
  return formatDate(date);
}

export function tenure(posting) {
  const start = formatMonthYear(posting?.startDate);
  if (posting?.isCurrent) return start ? `${start} – Present` : "Present";
  const end = formatMonthYear(posting?.endDate);
  if (start && end) return `${start} – ${end}`;
  return start || end || "";
}

export function tenureYears(posting) {
  const start = toDate(posting?.startDate)?.getFullYear();
  const end = posting?.isCurrent ? "Present" : toDate(posting?.endDate)?.getFullYear();
  if (start && end) return start === end ? String(start) : `${start} – ${end}`;
  return String(start || end || "");
}

export function formatBytes(bytes) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const hasDevanagari = (text) => /[ऀ-ॿ]/.test(text || "");
