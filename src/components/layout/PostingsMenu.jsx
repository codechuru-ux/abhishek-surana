import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowRight, ChevronDown, Landmark } from "lucide-react";
import Img from "../ui/Img";
import { Skeleton } from "../ui/States";
import { useDistricts } from "../../lib/shared";

/*
 * The Postings entry of the main menu. "Postings" itself always goes to the
 * Postings page; the places open from a dropdown (hover or the chevron on
 * desktop) or from a sheet above the tab bar on phones. Data: GET /districts,
 * fetched once per visit and shared (lib/shared.js).
 */

function Thumb({ district }) {
  return district.heroImage ? (
    <Img
      image={district.heroImage}
      alt=""
      ratio="1 / 1"
      width={160}
      sizes="3rem"
      className="size-12 shrink-0 rounded-xl"
    />
  ) : (
    <span
      aria-hidden="true"
      className="deep-band flex size-12 shrink-0 items-center justify-center rounded-xl font-serif text-lg font-bold text-transparent [-webkit-text-stroke:1px_rgb(182_138_86/0.7)]"
    >
      {district.name.charAt(0)}
    </span>
  );
}

/* The menu's content, shared by the desktop dropdown and the phone sheet. */
function PostingsPanel({ onNavigate, id }) {
  const { pathname } = useLocation();
  const { data: districts, loading, error } = useDistricts();
  const list = districts || [];
  return (
    <div id={id} className="postings-panel rounded-[1.5rem] border border-line bg-surface p-2">
      <div className="flex items-baseline justify-between px-3 pb-2 pt-2.5">
        <span className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-brass-ink">
          Postings
        </span>
        {list.length > 0 && (
          <span className="text-xs text-mute">
            {list.length} {list.length === 1 ? "place" : "places"}
          </span>
        )}
      </div>
      {loading ? (
        <div className="space-y-2 p-2" role="status" aria-label="Loading postings">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      ) : error ? (
        <p className="px-3 py-3 text-sm text-slate">The postings could not be loaded.</p>
      ) : !list.length ? (
        <p className="px-3 py-3 text-sm text-slate">Postings will appear here soon.</p>
      ) : (
        <ul className="max-h-[min(26rem,55svh)] overflow-y-auto">
          {list.map((district) => {
            const to = `/postings/${district.slug}`;
            const here = pathname === to || pathname.startsWith(`${to}/`);
            return (
              <li key={district.id}>
                <Link
                  to={to}
                  onClick={onNavigate}
                  aria-current={here ? "page" : undefined}
                  className={`group flex items-center gap-3 rounded-2xl p-2 no-underline transition-colors duration-200 hover:bg-sunk ${here ? "bg-sunk" : ""}`}
                >
                  <Thumb district={district} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="font-serif text-[0.9375rem] font-bold text-ink">{district.name}</span>
                      {district.isCurrent && (
                        <span className="rounded-full bg-brass-soft px-2 py-0.5 text-[0.625rem] font-bold uppercase tracking-[0.12em] text-brass-ink">
                          Now
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-mute">{district.designation}</span>
                  </span>
                  <ArrowRight
                    size={15}
                    aria-hidden="true"
                    className="shrink-0 -translate-x-1 text-brass opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <Link
        to="/postings"
        onClick={onNavigate}
        className="mt-1.5 flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-sunk text-sm font-bold text-ink no-underline transition-colors duration-300 hover:bg-navy hover:text-on-navy"
      >
        View all postings <ArrowRight size={15} aria-hidden="true" />
      </Link>
    </div>
  );
}

/* Close on a press outside `ref` while `open`. */
function useOutside(ref, open, close) {
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (event) => !ref.current?.contains(event.target) && close();
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [ref, open, close]);
}

/* Desktop: hover opens (with a short grace period so the cursor can travel into the
   menu), the chevron toggles it for keyboard and touch, Esc closes it. */
export function PostingsNavItem() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const root = useRef(null);
  const toggle = useRef(null);
  const timer = useRef(0);
  const active = pathname === "/postings" || pathname.startsWith("/postings/");

  const show = () => {
    clearTimeout(timer.current);
    setMounted(true);
    setOpen(true);
  };
  const hide = (delay = 160) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), delay);
  };
  const closeNow = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };
  useOutside(root, open, closeNow);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <li
      ref={root}
      className="relative"
      onMouseEnter={show}
      onMouseLeave={() => hide()}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          closeNow();
          toggle.current?.focus();
        }
      }}
      onBlur={(event) => !root.current?.contains(event.relatedTarget) && hide(0)}
    >
      <div
        className={`flex items-center rounded-full transition-all duration-300 ${active ? "bg-navy text-on-navy shadow-sm" : open ? "bg-sunk text-ink" : "text-slate hover:bg-sunk hover:text-ink"}`}
      >
        <NavLink
          to="/postings"
          end
          onClick={closeNow}
          className="inline-flex min-h-10 items-center gap-2 pl-4 pr-1 text-sm font-semibold no-underline"
        >
          <Landmark size={16} aria-hidden="true" />
          Postings
        </NavLink>
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="postings-menu"
          aria-label={open ? "Hide the list of postings" : "Show the list of postings"}
          onClick={() => (open ? closeNow() : show())}
          className="mr-1 flex size-8 items-center justify-center rounded-full transition-colors hover:bg-black/5"
        >
          <ChevronDown
            size={15}
            aria-hidden="true"
            className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {/* pt-3 is part of the hover area, so the cursor never crosses a gap. */}
      <div
        className={`absolute left-1/2 top-full z-50 w-[23rem] -translate-x-1/2 pt-3 transition-[opacity,translate,visibility] duration-300 ease-calm ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1.5 opacity-0"}`}
      >
        {mounted && <PostingsPanel id="postings-menu" onNavigate={closeNow} />}
      </div>
    </li>
  );
}

/* Phones: the Postings tab opens a sheet of places above the tab bar. */
export function PostingsTab({ className }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const active = pathname === "/postings" || pathname.startsWith("/postings/");
  const close = () => setOpen(false);
  useOutside(root, open, close);

  return (
    <li ref={root} onKeyDown={(event) => event.key === "Escape" && close()}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="postings-sheet"
        onClick={() => setOpen((o) => !o)}
        className={`${className(active)} w-full ${open && !active ? "bg-white/10 text-white" : ""}`}
      >
        <Landmark size={20} strokeWidth={active || open ? 2.4 : 1.9} aria-hidden="true" />
        Postings
      </button>
      {open && (
        // The tab bar (backdrop-blurred, so it is the containing block) anchors the sheet.
        <div className="absolute inset-x-0 bottom-full z-50 mb-2.5 animate-rise">
          <PostingsPanel id="postings-sheet" onNavigate={close} />
        </div>
      )}
    </li>
  );
}
