export const FILTERS = [
  ["all", "All"],
  ["update", "Updates"],
  ["article", "Articles"],
];

export default function FeedFilters({ value, onChange, label = "Show" }) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 rounded-full bg-sunk p-1">
      {FILTERS.map(([key, text]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={`min-h-9 rounded-full px-4 text-sm font-semibold transition-all ${value === key ? "bg-surface text-ink shadow-card" : "text-slate hover:text-ink"}`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
