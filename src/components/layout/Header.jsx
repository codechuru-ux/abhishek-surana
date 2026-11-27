import { Link, NavLink } from "react-router-dom";
import { ArrowUpToLine, House, Images, Landmark, Moon, PenLine, Sun, UserRound } from "lucide-react";
import Monogram from "./Monogram";
import { PostingsNavItem, PostingsTab } from "./PostingsMenu";
import { useSite } from "./SiteContext";
import { useTheme } from "../../lib/theme";

export const NAV = [
  { to: "/", label: "Home", icon: House, end: true },
  { to: "/about", label: "About", icon: UserRound },
  { to: "/postings", label: "Postings", icon: Landmark },
  { to: "/writings", label: "Blogs", icon: PenLine },
  { to: "/gallery", label: "Gallery", icon: Images },
];

const desktopLink = ({ isActive }) =>
  `inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold no-underline transition-all duration-300 ${isActive ? "bg-navy text-on-navy shadow-sm" : "text-slate hover:bg-sunk hover:text-ink"}`;

const roundButton =
  "flex size-10 items-center justify-center rounded-full bg-sunk text-ink transition-all duration-300 hover:bg-line";

function ThemeToggle() {
  const [theme, toggle] = useTheme();
  const dark = theme === "dark";
  const Icon = dark ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={toggle}
      className={`${roundButton} hover:rotate-12`}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light mode" : "Dark mode"}
    >
      <Icon key={theme} size={19} aria-hidden="true" className="animate-rise" />
    </button>
  );
}

/* Back to the very top of the website (unlike a page bar's arrow, which returns to that bar). */
function TopButton() {
  const toTop = () => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <button
      type="button"
      onClick={toTop}
      className={`${roundButton} group`}
      aria-label="Back to the top of the website"
      title="Back to the top of the website"
    >
      <ArrowUpToLine
        size={18}
        aria-hidden="true"
        className="transition-transform duration-300 group-hover:-translate-y-0.5"
      />
    </button>
  );
}

const tabClass = (on) =>
  `flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-full text-[0.625rem] font-bold no-underline transition-all duration-300 ${on ? "bg-brass text-deep" : "text-white/60 active:scale-95"}`;

/* Phone navigation: a floating, app-style tab bar. */
function TabBar() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 md:hidden"
    >
      <ul className="relative mx-auto grid max-w-md grid-cols-5 gap-1 rounded-full border border-white/10 bg-deep/90 p-1.5 shadow-lift backdrop-blur-xl">
        {NAV.map(({ to, label, icon: Icon, end }) =>
          to === "/postings" ? (
            <PostingsTab key={to} className={tabClass} />
          ) : (
            <li key={to}>
              <NavLink to={to} end={end} className={({ isActive }) => tabClass(isActive)}>
                {({ isActive }) => (
                  <>
                    <Icon size={20} strokeWidth={isActive ? 2.4 : 1.9} aria-hidden="true" />
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          )
        )}
      </ul>
    </nav>
  );
}

export default function Header() {
  const site = useSite();
  const name = site?.settings?.displayName || "Abhishek Surana, IAS";

  return (
    <>
      {/*
        The header sits in a "track" in the normal flow. On a page with its own bar
        (PageNav), the track reaches down to that bar's place in the page, and the
        header is sticky inside it: it waits at the top while the page intro scrolls
        by, then the end of the track pushes it out exactly as the page bar arrives
        (and lets it back in on the way up). Without a page bar the track is just the
        header's height, so the header simply scrolls away. See .header-track.
        Name on the left, links in the centre, theme and back-to-top on the right.
      */}
      <div data-header-track className="header-track">
        <header className="site-header border-b border-line bg-surface">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2"
          >
            Skip to content
          </a>
          <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-3 px-4 sm:px-6 xl:grid xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <Link
              to="/"
              className="flex min-h-11 min-w-0 items-center gap-2.5 justify-self-start no-underline"
            >
              <Monogram size={38} />
              <span className="truncate font-serif text-base font-bold tracking-tight text-ink sm:text-lg md:max-lg:hidden">
                {name}
              </span>
            </Link>
            <nav aria-label="Main" className="hidden md:block">
              <ul className="flex items-center gap-0.5">
                {NAV.map(({ to, label, icon: Icon, end }) =>
                  to === "/postings" ? (
                    <PostingsNavItem key={to} />
                  ) : (
                    <li key={to}>
                      <NavLink to={to} end={end} className={desktopLink}>
                        <Icon size={16} aria-hidden="true" />
                        {label}
                      </NavLink>
                    </li>
                  )
                )}
              </ul>
            </nav>
            <div className="flex items-center justify-self-end gap-1.5">
              <ThemeToggle />
              <TopButton />
            </div>
          </div>
        </header>
      </div>
      <TabBar />
    </>
  );
}
