import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import Img from "../ui/Img";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/*
 * The full story of one initiative, over the district page. Esc, the close button
 * or a click on the backdrop close it; focus stays inside while it is open and
 * returns to the card that opened it. On phones it rises as a bottom sheet.
 * Rendered into <body> so animated ancestors cannot trap `position: fixed`.
 * Shows the initiative's image, title, tagline and description (plain text).
 */
export default function InitiativeModal({ initiative, place, onClose }) {
  const panel = useRef(null);
  const opener = useRef(null);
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
          {initiative.image && (
            <div className="p-2.5 pb-0 sm:p-3 sm:pb-0">
              <Img
                image={initiative.image}
                alt={`${initiative.title}, ${place}`}
                ratio="16 / 9"
                width={1400}
                sizes="(min-width: 768px) 48rem, 100vw"
                className="rounded-[1.35rem]"
                eager
              />
            </div>
          )}

          <div className="px-5 pb-8 pt-6 sm:px-10 sm:pb-10 sm:pt-8">
            <span className="inline-flex items-center rounded-full bg-brass-soft px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-brass-ink">
              {place}
            </span>
            <h2 id={titleId} className="mt-4 text-3xl leading-tight sm:text-4xl">
              {initiative.title}
            </h2>
            {initiative.tagline && (
              <p className="mt-3 border-l-2 border-brass pl-4 font-serif text-lg font-medium leading-snug text-slate sm:text-xl">
                {initiative.tagline}
              </p>
            )}
            {initiative.description && (
              <p className="mt-6 max-w-read whitespace-pre-line text-[1.0625rem] leading-relaxed text-ink">
                {initiative.description}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
