import { useId, useRef, useState } from "react";
import { Check, CheckCircle2, Circle, Eye, EyeOff, LoaderCircle, Moon, Sun } from "lucide-react";
import Button from "../../components/ui/Button";
import { ErrorState, Skeleton } from "../../components/ui/States";
import { Card, PageHeader, inputClass, useFeedback } from "../../components/admin/ui";
import { errorMap, focusFirstInvalid, saveMessage } from "../../components/admin/kit";
import useFetch from "../../lib/useFetch";
import { applyTheme } from "../../lib/theme";
import { changePassword, settings } from "../../services/admin";

/* The server's rules for a new password, checked as the admin types. */
const RULES = [
  ["10 to 72 characters", (v) => v.length >= 10 && new TextEncoder().encode(v).length <= 72],
  ["At least one letter", (v) => /[A-Za-z]/.test(v)],
  ["At least one number", (v) => /\d/.test(v)],
  ["At least one symbol, like @ or #", (v) => /[^A-Za-z0-9]/.test(v)],
  ["No space at the start or end", (v) => v.length > 0 && v.trim() === v],
];

const EMPTY = { currentPassword: "", newPassword: "", confirmPassword: "" };

function PasswordField({ name, label, value, onChange, onBlur, error, autoComplete, describedBy }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const errorId = `${id}-error`;
  return (
    <div>
      <p className="flex gap-1 text-sm font-semibold text-ink">
        <label htmlFor={id}>{label}</label>
        <span className="text-danger" aria-hidden="true">
          *
        </span>
      </p>
      <div className="relative mt-1.5">
        <input
          id={id}
          name={name}
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={[error && errorId, describedBy].filter(Boolean).join(" ") || undefined}
          className={`${inputClass} pr-12 ${error ? "border-danger" : ""}`}
        />
        <button
          type="button"
          onClick={() => setShown((v) => !v)}
          aria-label={shown ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={shown}
          className="absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-mute hover:bg-sunk hover:text-ink"
        >
          {shown ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function PasswordCard() {
  const form = useRef(null);
  const rulesId = useId();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [alert, setAlert] = useState("");
  const [done, setDone] = useState("");
  const [busy, setBusy] = useState(false);

  const leave = (name) => () => setTouched((t) => ({ ...t, [name]: true }));
  const set = (name) => (value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
    setDone("");
  };

  const validate = ({ currentPassword, newPassword, confirmPassword }) => {
    const found = {};
    if (!currentPassword) found.currentPassword = "Enter your current password.";
    const broken = RULES.find(([, ok]) => !ok(newPassword));
    if (!newPassword) found.newPassword = "Enter a new password.";
    else if (broken) found.newPassword = `The new password needs: ${broken[0].toLowerCase()}.`;
    else if (newPassword === currentPassword)
      found.newPassword = "The new password must be different from the current one.";
    if (!confirmPassword) found.confirmPassword = "Type the new password again.";
    else if (confirmPassword !== newPassword) found.confirmPassword = "The two new passwords do not match.";
    return found;
  };

  const LABELS = {
    currentPassword: "Current password",
    newPassword: "New password",
    confirmPassword: "Confirm new password",
  };
  const problems = validate(values);
  const missing = Object.keys(problems).map((k) => LABELS[k]);
  // Server errors first, then the browser's checks for the fields the admin has left.
  const errorOf = (name) => errors[name] || (touched[name] ? problems[name] : undefined);

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setAlert("");
    setDone("");
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return focusFirstInvalid(form.current);
    setBusy(true);
    try {
      await changePassword(values);
      setValues(EMPTY);
      setTouched({});
      setDone("Password changed. You stay signed in here; other browsers were signed out.");
    } catch (error) {
      const fromServer = errorMap(error);
      setErrors(fromServer);
      setAlert(error.status === 401 ? "The current password is incorrect." : saveMessage(error));
      if (error.status === 401) setErrors({ currentPassword: "The current password is incorrect." });
      focusFirstInvalid(form.current);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card
      title="Change password"
      description="Other browsers where you are signed in are signed out when you change it."
    >
      <form ref={form} onSubmit={submit} noValidate className="grid max-w-md gap-5">
        {alert && (
          <p
            role="alert"
            className="rounded-md border border-danger/40 bg-danger-soft p-3 text-sm text-danger"
          >
            {alert}
          </p>
        )}
        {done && (
          <p
            role="status"
            className="flex items-start gap-2 rounded-md border border-success/40 bg-surface p-3 text-sm text-ink"
          >
            <CheckCircle2 size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-success" /> {done}
          </p>
        )}
        <PasswordField
          name="currentPassword"
          label="Current password"
          autoComplete="current-password"
          value={values.currentPassword}
          onChange={set("currentPassword")}
          onBlur={leave("currentPassword")}
          error={errorOf("currentPassword")}
        />
        <div>
          <PasswordField
            name="newPassword"
            label="New password"
            autoComplete="new-password"
            value={values.newPassword}
            onChange={set("newPassword")}
            onBlur={leave("newPassword")}
            error={errorOf("newPassword")}
            describedBy={rulesId}
          />
          <ul id={rulesId} className="mt-2 grid gap-1 text-sm" aria-label="Password rules">
            {RULES.map(([text, ok]) => {
              const met = ok(values.newPassword);
              return (
                <li key={text} className={`flex items-center gap-2 ${met ? "text-success" : "text-mute"}`}>
                  {met ? <Check size={15} aria-hidden="true" /> : <Circle size={13} aria-hidden="true" />}
                  {text}
                  <span className="sr-only">{met ? "(done)" : "(not yet)"}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <PasswordField
          name="confirmPassword"
          label="Confirm new password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={set("confirmPassword")}
          onBlur={leave("confirmPassword")}
          error={errorOf("confirmPassword")}
        />
        <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center">
          <Button type="submit" disabled={busy || missing.length > 0}>
            {busy && <LoaderCircle size={16} aria-hidden="true" className="animate-spin" />}
            {busy ? "Changing…" : "Change password"}
          </Button>
          {!busy && missing.length > 0 && (
            <p className="text-sm text-mute">To continue, complete: {missing.join(", ")}.</p>
          )}
        </div>
      </form>
    </Card>
  );
}

/* A small preview of each theme's colours. */
const THEMES = [
  { id: "light", label: "Light", icon: Sun, colors: ["#f7f4ee", "#172b3a", "#b68a56", "#e9e1d5"] },
  { id: "dark", label: "Dark", icon: Moon, colors: ["#0d1922", "#e9e1d5", "#c9a06d", "#172b3a"] },
];

function ThemeCard() {
  const { toast } = useFeedback();
  const current = useFetch(settings.get, []);
  const [chosen, setChosen] = useState(null);
  const [busy, setBusy] = useState(null);
  const theme = chosen || current.data?.theme || "light";

  const choose = async (id) => {
    if (id === theme || busy) return;
    setBusy(id);
    try {
      const saved = await settings.update(id);
      const value = applyTheme(saved?.theme || id);
      setChosen(value);
      toast(`The website now uses the ${value} theme.`);
    } catch (error) {
      toast(saveMessage(error), "error");
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card title="Website theme" description="Applies to every visitor of the website.">
      {current.loading ? (
        <div className="grid max-w-xl gap-4 sm:grid-cols-2">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      ) : current.error ? (
        <ErrorState error={current.error} onRetry={current.reload} />
      ) : (
        <div role="radiogroup" aria-label="Website theme" className="grid max-w-xl gap-4 sm:grid-cols-2">
          {THEMES.map(({ id, label, icon: Icon, colors }) => {
            const active = id === theme;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={Boolean(busy)}
                onClick={() => choose(id)}
                className={`rounded-lg border-2 p-4 text-left transition-colors disabled:cursor-wait ${active ? "border-navy" : "border-line hover:border-line-strong"}`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 font-semibold text-ink">
                    <Icon size={18} aria-hidden="true" /> {label}
                  </span>
                  {busy === id ? (
                    <LoaderCircle size={18} aria-hidden="true" className="animate-spin text-mute" />
                  ) : (
                    active && <CheckCircle2 size={18} aria-hidden="true" className="text-navy" />
                  )}
                </span>
                <span
                  aria-hidden="true"
                  className="mt-3 flex h-16 overflow-hidden rounded-md border border-line"
                  style={{ background: colors[0] }}
                >
                  <span className="m-2 flex flex-1 flex-col justify-center gap-1.5">
                    <span className="block h-2 w-3/4 rounded-full" style={{ background: colors[1] }} />
                    <span className="block h-2 w-1/2 rounded-full" style={{ background: colors[3] }} />
                  </span>
                  <span className="m-2 w-8 rounded" style={{ background: colors[2] }} />
                </span>
              </button>
            );
          })}
        </div>
      )}
    </Card>
  );
}

export default function Account() {
  return (
    <>
      <PageHeader title="My Account" />
      <div className="grid gap-6">
        <PasswordCard />
        <ThemeCard />
      </div>
    </>
  );
}
