import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import Img from "../ui/Img";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/*
 * The full story of one initiative, over the district page. Esc, the close button
 * or a click on the backdrop close it; focus stays inside while it is open and
 * returns to the card that opened it. On phones it rises as a bottom sheet.
 * Rendered into <body> so animated ancestors cannot trap `position: fixed`.
 * Give it key={initiative.slug} so each initiative opens on its first photograph.
 */
export default function InitiativeModal({ initiative, place, onClose }) {
  const panel = useRef(null);
  const opener = useRef(null);
  const [shown, setShown] = useState(0);
  const open = Boolean(initiative);

  useEffect(() => {
    if (!open) return undefined;
    opener.current = document.activeElement;
    panel.current?.querySelector("[data-close]")?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      opener.current?.focus?.();
    };
  }, [open, initiative?.slug]);

  if (!initiative) return null;
  const photos = [initiative.image, ...(initiative.gallery || [])].filter(Boolean);
  const photo = photos[shown] || photos[0];
  const titleId = `initiative-${initiative.slug}-title`;

  const onKeyDown = (event) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
    }
    if (event.key === "Tab") {
      const items = [...panel.current.querySelectorAll(FOCUSABLE)];
      const at = items.indexOf(document.activeElement);
      const next = event.shiftKey ? (at <= 0 ? items.length - 1 : at - 1) : (at + 1) % items.length;
      event.preventDefault();
      items[next]?.focus();
    }
  };

  return createPortal(
    <div
      className="initiative-modal fixed inset-0 z-[65] flex items-end justify-center sm:items-center sm:p-6"
      onKeyDown={onKeyDown}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close"
        onClick={onClose}
        className="initiative-modal-backdrop absolute inset-0 cursor-default bg-deep/70 backdrop-blur-[2px]"
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="initiative-modal-panel relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[1.75rem] border border-line bg-surface shadow-lift sm:max-h-[calc(100dvh-3rem)] sm:rounded-[1.75rem]"
      >
        <button
          type="button"
          data-close
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-20 flex size-10 items-center justify-center rounded-full bg-surface/95 text-ink shadow-card ring-1 ring-line transition-all duration-300 hover:rotate-90 hover:bg-navy hover:text-on-navy sm:right-4 sm:top-4"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <div className="overflow-y-auto overscroll-contain">
          {photo && (
            <div className="p-2.5 pb-0 sm:p-3 sm:pb-0">
              <Img
                image={photo}
                alt={`${initiative.title}, ${place}`}
                ratio="16 / 9"
                width={1400}
                sizes="(min-width: 768px) 48rem, 100vw"
                className="rounded-[1.35rem]"
                eager
              />
              {photos.length > 1 && (
                <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Photographs">
                  {photos.map((p, i) => (
                    <button
                      key={p.secure_url}
                      type="button"
                      aria-pressed={i === shown}
                      aria-label={`Photograph ${i + 1}`}
                      onClick={() => setShown(i)}
                      className={`shrink-0 overflow-hidden rounded-xl ring-2 transition ${i === shown ? "ring-brass" : "ring-transparent opacity-70 hover:opacity-100"}`}
                    >
                      <Img image={p} alt="" ratio="4 / 3" width={200} sizes="6rem" className="w-24" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="px-5 pb-8 pt-6 sm:px-10 sm:pb-10 sm:pt-8">
            <div className="flex flex-wrap items-center gap-2">
              {initiative.category && (
                <span className="rounded-full bg-brass-soft px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-brass-ink">
                  {initiative.category}
                </span>
              )}
              {initiative.status && (
                <span className="rounded-full border border-line px-3 py-1 text-xs font-semibold text-slate">
                  {initiative.status}
                </span>
              )}
              <span className="text-xs font-semibold text-mute">{place}</span>
            </div>
            <h2 id={titleId} className="mt-4 text-3xl leading-tight sm:text-4xl">
              {initiative.title}
            </h2>
            {initiative.summary && (
              <p className="mt-3 border-l-2 border-brass pl-4 font-serif text-lg font-medium leading-snug text-slate sm:text-xl">
                {initiative.summary}
              </p>
            )}
            <div className="mt-6 max-w-read space-y-4 text-[1.0625rem] leading-relaxed text-ink">
              {initiative.description.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>

            {initiative.startups && <Startups {...initiative.startups} />}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* Additional material an initiative can carry: the startups that came out of it. */
function Startups({ title, intro, items }) {
  return (
    <section aria-labelledby="initiative-startups" className="mt-10 border-t border-line pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="initiative-startups" className="text-xl sm:text-2xl">
          {title}
        </h3>
        <span className="text-sm font-semibold tabular-nums text-brass-ink">{items.length} ideas</span>
      </div>
      {intro && <p className="mt-2 text-slate">{intro}</p>}
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {items.map((s) => (
          <li key={s.name} className="flex gap-3.5 rounded-2xl border border-line bg-paper p-3.5">
            <Img
              image={s.logo}
              alt=""
              ratio="1 / 1"
              width={160}
              sizes="3.5rem"
              className="size-14 shrink-0 rounded-xl bg-white ring-1 ring-line"
              imgClassName="!object-contain p-1"
            />
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-serif font-bold text-ink">{s.name}</span>
                <span className="text-[0.6875rem] font-bold uppercase tracking-[0.1em] text-brass-ink">
                  {s.sector}
                </span>
              </p>
              <p className="text-sm font-semibold text-slate">{s.tagline}</p>
              <p className="mt-1 text-sm leading-relaxed text-mute">{s.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
