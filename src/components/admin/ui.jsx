import { createContext, useCallback, useContext, useId, useRef, useState } from "react";
import { ChevronUp, ChevronDown, Trash2, X, CheckCircle2, AlertCircle } from "lucide-react";
import Button from "../ui/Button";

export const inputClass =
  "w-full rounded-md border border-line-strong bg-surface px-3 py-2.5 text-base text-ink placeholder:text-mute focus:border-navy disabled:bg-sunk";

/* Label + control + plain-language hint + inline error. */
export function Field({ label, hint, error, children, required, className = "" }) {
  const id = useId();
  const control =
    typeof children === "function"
      ? children({
          id,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": hint || error ? `${id}-help` : undefined,
        })
      : children;
  return (
    <div className={className}>
      <div className="flex gap-1 text-sm font-semibold text-ink">
        <label htmlFor={id}>{label}</label>
        {required && (
          <span className="text-danger" aria-hidden="true">
            *
          </span>
        )}
      </div>
      <div className="mt-1.5">{control}</div>
      {(error || hint) && (
        <p id={`${id}-help`} className={`mt-1.5 text-sm ${error ? "text-danger" : "text-mute"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

export function TextInput({ label, hint, error, required, value, onChange, className, ...props }) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {(a11y) => (
        <input
          {...a11y}
          {...props}
          required={required}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      )}
    </Field>
  );
}

export function TextArea({ label, hint, error, required, value, onChange, rows = 4, className, ...props }) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {(a11y) => (
        <textarea
          {...a11y}
          {...props}
          rows={rows}
          required={required}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      )}
    </Field>
  );
}

export function Select({ label, hint, error, value, onChange, options, className }) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(a11y) => (
        <select
          {...a11y}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        >
          {options.map(([v, text]) => (
            <option key={v} value={v}>
              {text}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

export function Toggle({ label, hint, checked, onChange }) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${checked ? "border-navy bg-navy" : "border-line-strong bg-sunk"}`}
      >
        <span
          className={`inline-block size-5 rounded-full bg-white shadow-sm transition-transform ${checked ? "translate-x-6" : "translate-x-1"}`}
        />
      </button>
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-sm font-semibold">{label}</span>
        {hint && <span className="block text-sm text-mute">{hint}</span>}
      </label>
    </div>
  );
}

export function Card({ title, description, children, actions, className = "" }) {
  return (
    <section className={`rounded-lg border border-line bg-surface p-5 sm:p-6 ${className}`}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-serif text-lg">{title}</h2>}
            {description && <p className="mt-1 text-sm text-slate">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageHeader({ title, description, actions, back }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {back}
        <h1 className="text-2xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-slate">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

const BADGES = {
  published: "bg-success-soft text-success",
  draft: "bg-sunk text-slate",
  pending: "bg-brass-soft text-brass-ink",
  approved: "bg-success-soft text-success",
  rejected: "bg-danger-soft text-danger",
  info: "bg-navy-soft text-navy",
};

export function Badge({ tone = "info", children }) {
  return (
    <span
      className={`inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-semibold ${BADGES[tone] || BADGES.info}`}
    >
      {children}
    </span>
  );
}

export function MoveButtons({ index, count, onMove, onRemove, label = "item" }) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        disabled={index === 0}
        onClick={() => onMove(index, index - 1)}
        aria-label={`Move ${label} up`}
        className="flex size-10 items-center justify-center rounded-md text-slate hover:bg-sunk disabled:opacity-30"
      >
        <ChevronUp size={18} />
      </button>
      <button
        type="button"
        disabled={index === count - 1}
        onClick={() => onMove(index, index + 1)}
        aria-label={`Move ${label} down`}
        className="flex size-10 items-center justify-center rounded-md text-slate hover:bg-sunk disabled:opacity-30"
      >
        <ChevronDown size={18} />
      </button>
      {onRemove && (
        <button
          type="button"
          onClick={() => onRemove(index)}
          aria-label={`Remove ${label}`}
          className="flex size-10 items-center justify-center rounded-md text-danger hover:bg-danger-soft"
        >
          <Trash2 size={17} />
        </button>
      )}
    </div>
  );
}

export const move = (list, from, to) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

/* Errors from the API come back as [{ field, message }]. */
export const fieldError = (errors, field) => errors?.find((e) => e.field === field)?.message;

/* ---------------- Toasts and confirmation ---------------- */

const FeedbackContext = createContext(null);
export const useFeedback = () => useContext(FeedbackContext);

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const resolver = useRef(null);

  const toast = useCallback((message, tone = "success") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((list) => [...list, { id, message, tone }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 5000);
  }, []);

  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        resolver.current = resolve;
        setDialog(options);
      }),
    []
  );

  const close = (answer) => {
    resolver.current?.(answer);
    setDialog(null);
  };

  return (
    <FeedbackContext.Provider value={{ toast, confirm }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.tone === "error" ? "alert" : "status"}
            className={`flex items-start gap-3 rounded-md border bg-surface p-4 text-sm shadow-sm ${t.tone === "error" ? "border-danger/40" : "border-line"}`}
          >
            {t.tone === "error" ? (
              <AlertCircle size={18} className="shrink-0 text-danger" />
            ) : (
              <CheckCircle2 size={18} className="shrink-0 text-success" />
            )}
            <span className="flex-1">{t.message}</span>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setToasts((list) => list.filter((x) => x.id !== t.id))}
              className="text-mute hover:text-ink"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
      {dialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep/40 p-4"
          onKeyDown={(e) => e.key === "Escape" && close(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            className="w-full max-w-md rounded-lg border border-line bg-surface p-6"
          >
            <h2 id="confirm-title" className="font-serif text-lg">
              {dialog.title}
            </h2>
            {dialog.body && <p className="mt-2 text-sm text-slate">{dialog.body}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => close(false)} autoFocus>
                Cancel
              </Button>
              <Button variant={dialog.danger ? "danger" : "primary"} onClick={() => close(true)}>
                {dialog.confirmLabel || "Confirm"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </FeedbackContext.Provider>
  );
}
