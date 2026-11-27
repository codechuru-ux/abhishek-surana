import { lazy, Suspense, useState } from "react";
import { Navigate, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  PenLine,
  MapPinned,
  Images,
  MessageSquare,
  Settings,
  UserRound,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { FeedbackProvider } from "../../components/admin/ui";
import { PageSkeleton } from "../../components/ui/States";
import Monogram from "../../components/layout/Monogram";
import { isAdmin, clearToken } from "../../lib/auth";
import { logout } from "../../services/admin";
import Login from "./Login";

const Dashboard = lazy(() => import("./Dashboard"));
const Posts = lazy(() => import("./Posts"));
const PostEditor = lazy(() => import("./PostEditor"));
const PostingsAdmin = lazy(() => import("./PostingsAdmin"));
const PostingWorkspace = lazy(() => import("./PostingWorkspace"));
const InitiativeEditor = lazy(() => import("./InitiativeEditor"));
const GalleryAdmin = lazy(() => import("./GalleryAdmin"));
const CommentsAdmin = lazy(() => import("./CommentsAdmin"));
const SettingsAdmin = lazy(() => import("./SettingsAdmin"));
const Account = lazy(() => import("./Account"));

const NAV = [
  ["/admin", "Dashboard", LayoutDashboard, true],
  ["/admin/posts", "Posts", PenLine],
  ["/admin/postings", "Postings", MapPinned],
  ["/admin/gallery", "Photos", Images],
  ["/admin/comments", "Comments", MessageSquare],
  ["/admin/settings", "Site settings", Settings],
  ["/admin/account", "My account", UserRound],
];

function Shell({ children }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const signOut = async () => {
    try {
      await logout();
    } finally {
      clearToken();
      navigate("/admin/login", { replace: true });
    }
  };

  const nav = (
    <nav aria-label="Admin">
      <ul className="space-y-1">
        {NAV.map(([to, label, Icon, end]) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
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
      <div className="mt-6 space-y-1 border-t border-line pt-4">
        <a
          href="/"
          target="_blank"
          rel="noopener"
          className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm text-slate no-underline hover:bg-sunk"
        >
          <ExternalLink size={18} aria-hidden="true" /> View site
        </a>
        <button
          type="button"
          onClick={signOut}
          className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-sm text-slate hover:bg-sunk"
        >
          <LogOut size={18} aria-hidden="true" /> Sign out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="hidden border-r border-line bg-surface p-4 lg:block">
        <div className="sticky top-4">
          <p className="mb-6 flex items-center gap-2 px-2 font-serif font-semibold">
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
      {open && <div className="border-b border-line bg-surface p-3 lg:hidden">{nav}</div>}
      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
      </main>
    </div>
  );
}

/* Checked on every navigation, so signing in or out takes effect at once. */
function RequireAdmin({ children }) {
  return isAdmin() ? children : <Navigate to="/admin/login" replace />;
}

export default function AdminApp() {
  return (
    <FeedbackProvider>
      <title>Admin</title>
      <meta name="robots" content="noindex" />
      <Routes>
        <Route path="login" element={<Login />} />
        <Route
          path="*"
          element={
            <RequireAdmin>
              <Shell>
                <Routes>
                  <Route index element={<Dashboard />} />
                  <Route path="posts" element={<Posts />} />
                  <Route path="posts/new" element={<PostEditor />} />
                  <Route path="posts/:id" element={<PostEditor />} />
                  <Route path="postings" element={<PostingsAdmin />} />
                  <Route path="postings/new" element={<PostingWorkspace />} />
                  <Route path="postings/:id" element={<PostingWorkspace />} />
                  <Route path="postings/:postingId/initiatives/:id" element={<InitiativeEditor />} />
                  <Route path="gallery" element={<GalleryAdmin />} />
                  <Route path="comments" element={<CommentsAdmin />} />
                  <Route path="settings" element={<SettingsAdmin />} />
                  <Route path="account" element={<Account />} />
                  <Route path="blogs/*" element={<Navigate to="/admin/posts" replace />} />
                  <Route path="*" element={<Navigate to="/admin" replace />} />
                </Routes>
              </Shell>
            </RequireAdmin>
          }
        />
      </Routes>
    </FeedbackProvider>
  );
}
