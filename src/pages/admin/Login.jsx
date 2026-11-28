import { useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CircleAlert,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import Button from "../../components/ui/Button";
import Monogram from "../../components/layout/Monogram";
import { useSession } from "./session";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function check({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = "Enter your email address.";
  else if (!EMAIL.test(email.trim())) errors.email = "Enter a valid email address, like name@example.com.";
  if (!password) errors.password = "Enter your password.";
  return errors;
}

/* Turns a failed login into one message the admin can act on. */
function failureMessage(err) {
  if (err.status === 401) return "The email or password is incorrect. Please try again.";
  if (err.status === 429) return err.message || "Too many attempts. Please wait a few minutes and try again.";
  if (err.status === 422) return "Please correct the highlighted fields.";
  if (!err.status) return "Could not reach the server. Check your connection and try again.";
  return err.message || "Sign-in failed. Please try again.";
}

function InputField({ id, label, icon: Icon, error, inputRef, trailing, ...props }) {
  const helpId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="relative mt-1.5">
        <Icon
          size={18}
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 ${error ? "text-danger" : "text-mute"}`}
        />
        <input
          id={id}
          ref={inputRef}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? helpId : undefined}
          className={`min-h-12 w-full rounded-md border bg-surface py-3 pl-11 text-base text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-mute focus:outline-none focus:ring-4 ${trailing ? "pr-12" : "pr-3.5"} ${
            error
              ? "border-danger focus:border-danger focus:ring-danger/15"
              : "border-line-strong hover:border-dusty focus:border-navy focus:ring-brass/25"
          }`}
          {...props}
        />
        {trailing}
      </div>
      {error && (
        <p id={helpId} className="mt-1.5 flex items-start gap-1.5 text-sm text-danger">
          <CircleAlert size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const { signIn, notice } = useSession();
  const id = useId();
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  const update = (field) => (event) => {
    const { value } = event.target;
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setFailure("");

    const found = check(form);
    setErrors(found);
    if (found.email) return emailRef.current?.focus();
    if (found.password) return passwordRef.current?.focus();

    setBusy(true);
    try {
      await signIn(form.email.trim(), form.password);
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setBusy(false);
      setFailure(failureMessage(err));
      if (err.status === 422) {
        setErrors(Object.fromEntries(err.fields.map((f) => [f.field, f.message])));
      } else if (err.status === 401) {
        setForm((f) => ({ ...f, password: "" }));
        passwordRef.current?.focus();
      }
    }
  };

  return (
    <div className="min-h-svh bg-paper lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* Brand panel: a compact band on phones, a full column on large screens. */}
      <aside className="relative isolate overflow-hidden bg-deep px-4 py-6 text-on-deep sm:px-8 lg:flex lg:min-h-svh lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60rem 40rem at 110% -10%, rgb(182 138 86 / 0.22), transparent 60%), radial-gradient(40rem 30rem at -20% 110%, rgb(113 138 154 / 0.25), transparent 60%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "linear-gradient(to bottom, black, transparent 85%)",
          }}
        />

        <a
          href="/"
          className="inline-flex items-center gap-3 rounded-md text-on-deep no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass"
        >
          <Monogram size={44} />
          <span>
            <span className="block font-serif text-base leading-tight font-semibold">
              Abhishek Surana, IAS
            </span>
            <span className="block text-xs tracking-[0.18em] text-on-deep/70 uppercase">
              Website admin
            </span>
          </span>
        </a>

        <div className="hidden max-w-md lg:block">
          <p className="text-xs font-semibold tracking-[0.22em] text-brass uppercase">Administration</p>
          <p className="mt-4 font-serif text-4xl leading-[1.1] font-semibold text-on-deep xl:text-[2.75rem]">
            Keep the public record clear, current and accurate.
          </p>
          <span aria-hidden="true" className="mt-8 block h-px w-16 bg-brass" />
          <p className="mt-8 text-base text-on-deep/75">
            This area is for the website administrator. Every request is checked against a secure, server-side
            session.
          </p>
        </div>

        <p className="hidden items-center gap-2 text-sm text-on-deep/70 lg:flex">
          <ShieldCheck size={18} aria-hidden="true" className="text-brass" />
          Protected sign-in · Encrypted connection
        </p>
      </aside>

      <main className="flex items-start justify-center px-4 py-10 sm:px-8 sm:py-16 lg:items-center lg:py-12">
        <div className="w-full max-w-[26rem] animate-rise">
          <p className="text-xs font-semibold tracking-[0.22em] text-brass-ink uppercase">Admin sign in</p>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-ink sm:text-4xl">Welcome back</h1>
          <p className="mt-2 text-base text-slate">Sign in to manage the website content.</p>

          <form
            noValidate
            onSubmit={submit}
            aria-busy={busy}
            className="mt-8 rounded-lg border border-line bg-surface p-5 shadow-card sm:p-7"
          >
            {notice && !failure && (
              <p role="status" className="mb-5 rounded-md border border-line bg-sunk px-3.5 py-3 text-sm text-ink">
                {notice}
              </p>
            )}
            {failure && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-md border border-danger/30 bg-danger-soft px-3.5 py-3 text-sm text-danger"
              >
                <CircleAlert size={18} aria-hidden="true" className="mt-px shrink-0" />
                <span>{failure}</span>
              </div>
            )}

            <div className="space-y-5">
              <InputField
                id={`${id}-email`}
                label="Email"
                icon={Mail}
                type="email"
                name="email"
                inputMode="email"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="you@example.com"
                value={form.email}
                onChange={update("email")}
                readOnly={busy}
                error={errors.email}
                inputRef={emailRef}
              />
              <InputField
                id={`${id}-password`}
                label="Password"
                icon={LockKeyhole}
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                placeholder="Your password"
                value={form.password}
                onChange={update("password")}
                readOnly={busy}
                error={errors.password}
                inputRef={passwordRef}
                trailing={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    aria-controls={`${id}-password`}
                    className="absolute top-1/2 right-1.5 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-mute transition-colors hover:bg-sunk hover:text-ink focus-visible:outline-2 focus-visible:outline-brass"
                  >
                    {showPassword ? (
                      <EyeOff size={18} aria-hidden="true" />
                    ) : (
                      <Eye size={18} aria-hidden="true" />
                    )}
                  </button>
                }
              />
            </div>

            <Button type="submit" disabled={busy} className="mt-7 min-h-12 w-full text-base">
              {busy ? (
                <>
                  <LoaderCircle size={18} aria-hidden="true" className="animate-spin" /> Signing in…
                </>
              ) : (
                <>
                  Sign in <ArrowRight size={18} aria-hidden="true" />
                </>
              )}
            </Button>
          </form>

          <a
            href="/"
            className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate no-underline hover:text-ink"
          >
            <ArrowLeft size={16} aria-hidden="true" /> Back to the website
          </a>
        </div>
      </main>
    </div>
  );
}
