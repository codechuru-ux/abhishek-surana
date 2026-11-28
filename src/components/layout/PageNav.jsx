import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

/*
 * A page's own navigation bar: page name on the left, the page's sections or
 * categories in the middle, and an arrow on the right that returns to this bar.
 * It sits in the flow below the page intro and sticks to the top of the screen
 * once it reaches it (the main header has scrolled away by then). The sticky
 * element is a transparent band as wide as the page's content container (same
 * max-width and side padding), so the rounded capsule inside it lines up with the
 * content below; the gap above the capsule travels with it.
 *
 * Two modes, chosen by the props:
 * - Filter: pass `value` and `onSelect`. Items are buttons that drive the page's
 *   own state, so the bar and the page never disagree.
 * - Sections: omit them. Items link to elements with matching ids, and the
 *   active item follows the reader's scroll position.
 * Items: [{ id, label, count? }]; `icon` is the page's icon from the main menu.
 * `lead` replaces the icon and title on the left (a district page puts its
 * breadcrumb there); `title` still names the bar for screen readers.
 * Render it as a direct child of the page's
 * full-height wrapper so it stays stuck for the whole page.
 */

const GAP = 16; // breathing room between the bar and a section it scrolls to

const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const behavior = () => (reducedMotion() ? "auto" : "smooth");

export default function PageNav({
  title,
  icon: Icon,
  lead,
  items = [],
  value,
  onSelect,
  label,
  className = "",
}) {
  const filter = typeof onSelect === "function";
  const anchor = useRef(null);
  const bar = useRef(null);
  const strip = useRef(null);
  const lock = useRef(null);
  const [spied, setSpied] = useState(items[0]?.id);
  const [stuck, setStuck] = useState(false);
  const [pill, setPill] = useState(null);
  const active = filter ? value : spied;
  const ids = items.map((item) => item.id).join("|");

  /* The bar is "stuck" once the marker just above it has scrolled off screen. */
  useEffect(() => {
    const el = anchor.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) =>
      setStuck(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  /*
   * Navbar handover: tell the header's track where this bar starts in the page,
   * so the header waits at the top until this bar arrives and is pushed out by it
   * (see .header-track in index.css). Measured from layout (offsetTop ignores the
   * page-enter transform), again only when sizes change, never on scroll.
   */
  useLayoutEffect(() => {
    const track = document.querySelector("[data-header-track]");
    const header = track?.firstElementChild;
    const root = document.documentElement;
    if (!track || !header || !anchor.current) return undefined;
    const pageTop = (el) => {
      let y = 0;
      for (let node = el; node; node = node.offsetParent) y += node.offsetTop;
      return y;
    };
    const measure = () => {
      if (!anchor.current) return;
      const height = header.offsetHeight;
      const handover = Math.max(height, pageTop(anchor.current) - pageTop(track));
      root.style.setProperty("--handover", `${handover}px`);
      root.style.setProperty("--handover-shift", `${handover - height}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    observer.observe(header);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      root.style.removeProperty("--handover");
      root.style.removeProperty("--handover-shift");
    };
  }, []);

  /* Scroll-spy: the active section is the last one whose top has passed a line
     a little below the bar. At the very bottom of the page, the last section wins. */
  useEffect(() => {
    if (filter || !ids) return;
    const list = ids.split("|");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (lock.current) return;
      const line = (bar.current?.offsetHeight || 0) + window.innerHeight * 0.25;
      let current = list[0];
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atEnd) {
        const last = [...list].reverse().find((id) => {
          const el = document.getElementById(id);
          return el && el.getBoundingClientRect().top < window.innerHeight;
        });
        if (last) current = last;
      }
      setSpied(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [filter, ids]);

  /* Keep the active item in view inside the strip (narrow screens scroll sideways). */
  useEffect(() => {
    const list = strip.current;
    const item = list?.querySelector('[data-active="true"]');
    if (!list || !item || list.scrollWidth <= list.clientWidth) return;
    const left = item.offsetLeft;
    if (left < list.scrollLeft || left + item.offsetWidth > list.scrollLeft + list.clientWidth)
      list.scrollTo({
        left: Math.max(0, left - Math.max(0, (list.clientWidth - item.offsetWidth) / 2)),
        behavior: behavior(),
      });
  }, [active]);

  /* The active pill slides between items: measure the active item inside the strip. */
  useLayoutEffect(() => {
    const list = strip.current;
    if (!list) return;
    const measure = () => {
      const item = list.querySelector('[data-active="true"]');
      setPill(item ? { left: item.offsetLeft, width: item.offsetWidth } : null);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    [...list.querySelectorAll("li")].forEach((li) => observer.observe(li));
    return () => observer.disconnect();
  }, [active, ids]);

  /* Hold the clicked item active while the smooth scroll passes other sections. */
  const holdActive = (id) => {
    setSpied(id);
    clearTimeout(lock.current);
    lock.current = setTimeout(() => {
      lock.current = null;
      window.dispatchEvent(new Event("scroll"));
    }, 900);
  };
  useEffect(() => () => clearTimeout(lock.current), []);

  /* Where this bar rests in the page: the top of the bar, not the top of the site. */
  const restingTop = () => anchor.current.getBoundingClientRect().top + window.scrollY;
  const toBar = () => window.scrollTo({ top: restingTop(), behavior: behavior() });

  /* Scroll a section to just below the bar. */
  const scrollToSection = (id, how = behavior()) => {
    const el = document.getElementById(id);
    if (!el) return false;
    holdActive(id);
    const offset = (bar.current?.offsetHeight || 0) + GAP;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: how });
    return true;
  };

  const goToSection = (event, id) => {
    if (!scrollToSection(id)) return;
    event.preventDefault();
    window.history.replaceState(window.history.state, "", `#${id}`);
  };

  /* Arriving with #section in the address (a link from another page): go there once laid out. */
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (filter || !id || !ids.split("|").includes(id)) return undefined;
    const frame = requestAnimationFrame(() => scrollToSection(id, "auto"));
    return () => cancelAnimationFrame(frame);
    // Only on arrival: later hash changes come from this bar itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids]);

  const choose = (id) => {
    onSelect(id);
    // Show the new results from their start rather than mid-way down the old list.
    // Read the bar's position now: the observer's `stuck` can lag a frame behind scrolling.
    if (anchor.current && anchor.current.getBoundingClientRect().top < 0) toBar();
  };

  const backToBar = () => {
    if (!filter && items[0]) holdActive(items[0].id);
    toBar();
  };

  const itemClass = (on) =>
    `relative z-10 inline-flex h-9 max-w-[11rem] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[0.8125rem] font-semibold tracking-[0.01em] no-underline transition-colors duration-300 sm:max-w-[18rem] sm:px-4 sm:text-sm ${on ? "text-on-navy" : "text-slate hover:bg-surface hover:text-ink"}`;

  /* A small bronze jewel opens beside the active label. */
  const jewel = (on) => (
    <span
      aria-hidden="true"
      className={`h-1.5 shrink-0 rounded-full bg-brass transition-all duration-300 ${on ? "w-1.5 opacity-100" : "-mr-1.5 w-0 opacity-0"}`}
    />
  );

  return (
    <>
      {/* Marks where the bar rests; spacing goes here, never on a wrapper, because a
          wrapper would become the bar's sticky container and stop it sticking. */}
      <div ref={anchor} aria-hidden="true" className={`-mb-px h-px ${className}`} />
      <nav
        ref={bar}
        aria-label={label || `${title} navigation`}
        className="page-nav pointer-events-none sticky top-0 z-30 mx-auto max-w-page px-4 pt-3 sm:px-6"
      >
        <div
          className={`page-nav-capsule pointer-events-auto relative flex h-14 w-full items-center gap-2 rounded-full border pl-2 pr-2 transition-[box-shadow,border-color] duration-500 ease-calm sm:gap-3 ${stuck ? "is-stuck border-line-strong" : "border-line"}`}
        >
          {lead || (
            <p className="flex min-w-0 shrink-0 items-center gap-2.5 sm:pr-1">
              {Icon && (
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-navy text-on-navy shadow-[inset_0_1px_0_rgb(255_255_255/0.14)]">
                  <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
                </span>
              )}
              <span className="max-w-[5.5rem] truncate font-serif text-[0.9375rem] font-bold tracking-tight text-ink sm:max-w-[13rem] sm:text-base">
                {title}
              </span>
            </p>
          )}

          <span aria-hidden="true" className="hidden h-6 w-px shrink-0 bg-line-strong sm:block" />

          <div className="flex min-w-0 flex-1 justify-center">
            <div className="min-w-0 max-w-full rounded-full bg-sunk ring-1 ring-inset ring-line">
              <ul
                ref={strip}
                className="relative flex items-center gap-0.5 overflow-x-auto p-1 [mask-image:linear-gradient(90deg,transparent,#000_0.6rem,#000_calc(100%-0.6rem),transparent)] [scrollbar-width:none] md:[mask-image:none] [&::-webkit-scrollbar]:hidden"
              >
                {pill && (
                  <span
                    aria-hidden="true"
                    className="page-nav-pill absolute bottom-1 top-1 rounded-full bg-navy transition-[left,width] duration-300 ease-calm"
                    style={{ left: pill.left, width: pill.width }}
                  />
                )}
                {items.map((item) => {
                  const on = active === item.id;
                  return (
                    <li key={item.id} className="shrink-0">
                      {filter ? (
                        <button
                          type="button"
                          data-active={on}
                          title={item.label}
                          aria-pressed={on}
                          onClick={() => choose(item.id)}
                          className={itemClass(on)}
                        >
                          {jewel(on)}
                          <span className="truncate">{item.label}</span>
                          {item.count ? (
                            <span className="text-xs font-medium tabular-nums opacity-60">{item.count}</span>
                          ) : null}
                        </button>
                      ) : (
                        <a
                          href={`#${item.id}`}
                          data-active={on}
                          title={item.label}
                          aria-current={on ? "true" : undefined}
                          onClick={(event) => goToSection(event, item.id)}
                          className={itemClass(on)}
                        >
                          {jewel(on)}
                          <span className="truncate">{item.label}</span>
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <button
            type="button"
            onClick={backToBar}
            aria-label={`Back to the top of ${title}`}
            title={`Back to the top of ${title}`}
            className="group flex size-10 shrink-0 items-center justify-center rounded-full bg-brass-soft text-brass-ink ring-1 ring-inset ring-brass/30 transition-all duration-300 hover:bg-brass hover:text-deep hover:ring-brass"
          >
            <ArrowUp
              size={17}
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:-translate-y-0.5"
            />
          </button>
        </div>
      </nav>
    </>
  );
}
