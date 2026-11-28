import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Images, Lightbulb, LoaderCircle, LogOut, MapPinned, PenLine, ShieldCheck, UserRound } from "lucide-react";
import Button from "../../components/ui/Button";
import Monogram from "../../components/layout/Monogram";
import { useSession } from "./session";

/* Shortcuts to each area. The dashboard makes no requests of its own. */
const CARDS = [
  ["/admin/blog", "My Blog", "Write updates and articles, and see their views and reactions.", PenLine],
  ["/admin/postings", "Postings", "Add districts, set the current posting and edit each district page.", MapPinned],
  ["/admin/photos", "Photos", "Add photographs to a district's gallery.", Images],
  ["/admin/initiatives", "Initiatives", "Describe the work done in each district.", Lightbulb],
  ["/admin/account", "My Account", "Change your password and the admin panel theme.", UserRound],
];

function Welcome() {
  const { admin, signOut } = useSession();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const logout = async () => {
    setBusy(true);
    try {
      await signOut();
    } finally {
      navigate("/admin", { replace: true });
    }
  };

  return (
    <section
      aria-labelledby="welcome-title"
      className="relative isolate mb-8 overflow-hidden rounded-lg bg-deep p-5 text-on-deep shadow-card sm:p-7"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background: "radial-gradient(36rem 20rem at 100% 0%, rgb(182 138 86 / 0.25), transparent 65%)",
        }}
      />
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="hidden sm:block">
            <Monogram size={52} />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-brass uppercase">Dashboard</p>
            <h1
              id="welcome-title"
              className="mt-1.5 font-serif text-2xl font-semibold text-on-deep sm:text-3xl"
            >
              Welcome, {admin?.name || "Admin"}
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-on-deep/70">
              <ShieldCheck size={15} aria-hidden="true" className="text-brass" />
              Signed in as {admin?.email}
            </p>
          </div>
        </div>
        <Button variant="outlineLight" onClick={logout} disabled={busy} className="self-start sm:self-auto">
          {busy ? (
            <LoaderCircle size={16} aria-hidden="true" className="animate-spin" />
          ) : (
            <LogOut size={16} aria-hidden="true" />
          )}
          {busy ? "Logging out…" : "Logout"}
        </Button>
      </div>
    </section>
  );
}

export default function Dashboard() {
  return (
    <>
      <Welcome />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CARDS.map(([to, title, text, Icon]) => (
          <li key={to}>
            <Link
              to={to}
              className="group flex h-full items-start gap-4 rounded-lg border border-line bg-surface p-5 no-underline transition-colors hover:border-navy"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-navy-soft text-navy">
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 font-serif text-lg font-semibold text-ink">
                  {title}
                  <ArrowRight size={16} aria-hidden="true" className="text-mute transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-1 block text-sm text-slate">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
