import { lazy, Suspense, useState } from "react";
import { Navigate, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  PenLine,
  MapPinned,
  Images,
  Lightbulb,
  UserRound,
  LogOut,
  Menu,
  X,
  ExternalLink,
  LoaderCircle,
} from "lucide-react";
import { FeedbackProvider } from "../../components/admin/ui";
import { PageSkeleton } from "../../components/ui/States";
import Button from "../../components/ui/Button";
import Monogram from "../../components/layout/Monogram";
import { SessionProvider, useSession } from "./session";
import { AdminThemeProvider } from "../../lib/theme";
import Login from "./Login";

const Dashboard = lazy(() => import("./Dashboard"));
const Blog = lazy(() => import("./Blog"));
const PostingsList = lazy(() => import("./PostingsList"));
const PhotosList = lazy(() => import("./DistrictItems").then((m) => ({ default: m.PhotosList })));
const InitiativesList = lazy(() => import("./DistrictItems").then((m) => ({ default: m.InitiativesList })));
const BlogForm = lazy(() => import("./Editors").then((m) => ({ default: m.BlogForm })));
const PostingForm = lazy(() => import("./Editors").then((m) => ({ default: m.PostingForm })));
const PhotoForm = lazy(() => import("./Editors").then((m) => ({ default: m.PhotoForm })));
const InitiativeForm = lazy(() => import("./Editors").then((m) => ({ default: m.InitiativeForm })));
const Account = lazy(() => import("./Account"));

const NAV = [
  ["/admin/dashboard", "Dashboard", LayoutDashboard],
  ["/admin/blog", "My Blog", PenLine],
  ["/admin/postings", "Postings", MapPinned],
  ["/admin/photos", "Photos", Images],
  ["/admin/initiatives", "Initiatives", Lightbulb],
  ["/admin/account", "My Account", UserRound],
];

function Shell({ children }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const session = useSession();

  const signOut = async () => {
    try {
      await session.signOut();
    } finally {
      navigate("/admin", { replace: true });
    }
  };

  /* The six sections at the top (scrolling when the screen is short), View Site and Sign Out at the bottom. */
  const nav = (
    <nav aria-label="Admin" className="flex min-h-0 flex-1 flex-col">
      <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto">
        {NAV.map(([to, label, Icon]) => (
          <li key={to}>
            <NavLink
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-semibold no-underline ${isActive ? "bg-navy text-on-navy" : "text-slate hover:bg-sunk hover:text-ink"}`
              }
            >
              <Icon size={18} aria-hidden="true" /> {label}
            </NavLink>
          </li>
        ))}
      </ul>
      <div data-testid="sidebar-actions" className="mt-4 shrink-0 space-y-1 border-t border-line pt-4">
        <a
          href="/"
          target="_blank"
          rel="noopener"
          className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm text-slate no-underline hover:bg-sunk hover:text-ink"
        >
          <ExternalLink size={18} aria-hidden="true" /> View Site
        </a>
        <button
          type="button"
          onClick={signOut}
          className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-sm text-slate hover:bg-sunk hover:text-ink"
        >
          <LogOut size={18} aria-hidden="true" /> Sign Out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="hidden border-r border-line bg-surface lg:block">
        <div data-testid="sidebar" className="sticky top-0 flex h-svh flex-col p-4">
          <p className="mb-6 flex shrink-0 items-center gap-2 px-2 font-serif font-semibold">
            <Monogram size={30} /> Admin
          </p>
          {nav}
        </div>
      </aside>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-surface px-3 lg:hidden">
        <p className="flex items-center gap-2 font-serif font-semibold">
          <Monogram size={28} /> Admin
        </p>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className="flex size-11 items-center justify-center rounded-md hover:bg-sunk"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <div className="fixed inset-x-0 bottom-0 top-14 z-30 flex flex-col bg-surface p-3 lg:hidden">
          {nav}
        </div>
      )}
      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
      </main>
    </div>
  );
}

/* Shown while the server confirms the session, or when it cannot be reached. */
function SessionScreen() {
  const { status, error, retry } = useSession();
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-paper px-4 text-center">
      <Monogram size={48} />
      {status === "unreachable" ? (
        <>
          <p role="alert" className="max-w-sm text-sm text-slate">
            {error?.message || "Could not reach the server."} The server may be starting up; this can take up
            to a minute.
          </p>
          <Button onClick={retry}>Try again</Button>
        </>
      ) : (
        <p role="status" className="flex items-center gap-2 text-sm text-mute">
          <LoaderCircle size={16} aria-hidden="true" className="animate-spin" /> Checking your session…
        </p>
      )}
    </div>
  );
}

/* /admin: the sign-in page, or straight to the dashboard when already signed in. */
function LoginGate() {
  const { status } = useSession();
  if (status === "signed-in") return <Navigate to="/admin/dashboard" replace />;
  if (status === "signed-out") return <Login />;
  return <SessionScreen />;
}

/* Every other admin page needs a session the server has confirmed. */
function RequireAdmin({ children }) {
  const { status } = useSession();
  if (status === "signed-in") return children;
  if (status === "signed-out") return <Navigate to="/admin" replace />;
  return <SessionScreen />;
}

export default function AdminApp() {
  return (
    // The admin panel's own theme, independent of the public website's.
    <AdminThemeProvider>
      <SessionProvider>
        <AdminRoutes />
      </SessionProvider>
    </AdminThemeProvider>
  );
}

function AdminRoutes() {
  return (
    <FeedbackProvider>
      <title>Admin</title>
      <meta name="robots" content="noindex" />
      <Routes>
        <Route index element={<LoginGate />} />
        {/* The old sign-in address. */}
        <Route path="login" element={<Navigate to="/admin" replace />} />
        <Route
          path="*"
          element={
            <RequireAdmin>
              <Shell>
                <Routes>
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="blog" element={<Blog />} />
                  <Route path="blog/new" element={<BlogForm />} />
                  <Route path="blog/:id/edit" element={<BlogForm />} />
                  <Route path="postings" element={<PostingsList />} />
                  <Route path="postings/new" element={<PostingForm />} />
                  <Route path="postings/:id/edit" element={<PostingForm />} />
                  <Route path="photos" element={<PhotosList />} />
                  <Route path="photos/new" element={<PhotoForm />} />
                  <Route path="photos/:id/edit" element={<PhotoForm />} />
                  <Route path="initiatives" element={<InitiativesList />} />
                  <Route path="initiatives/new" element={<InitiativeForm />} />
                  <Route path="initiatives/:id/edit" element={<InitiativeForm />} />
                  <Route path="account" element={<Account />} />
                  <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                </Routes>
              </Shell>
            </RequireAdmin>
          }
        />
      </Routes>
    </FeedbackProvider>
  );
}
