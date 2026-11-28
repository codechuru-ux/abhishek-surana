import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { imageUrl } from "../../lib/media";

/*
 * Full-screen photo viewer: Esc, the close button or a click on the backdrop
 * (anywhere but the photo, its caption and the controls) closes it; arrow keys and swipes move,
 * focus stays inside while open and returns to the opener on close.
 * Rendered into <body>: an animated ancestor (transform) would otherwise
 * trap `position: fixed` inside itself.
 */
export default function Lightbox({ items, index, onClose, onIndex }) {
  const dialog = useRef(null);
  const opener = useRef(null);
  const touch = useRef(null);
  const open = index >= 0 && index < items.length;
  const item = open ? items[index] : null;

  const step = useCallback(
    (delta) => onIndex((index + delta + items.length) % items.length),
    [index, items.length, onIndex]
  );

  useEffect(() => {
    if (!open) return undefined;
    opener.current = document.activeElement;
    dialog.current?.querySelector("button")?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      opener.current?.focus?.();
    };
  }, [open]);

  const onKeyDown = (event) => {
    if (event.key === "Escape") onClose();
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "Tab") {
      const buttons = [...dialog.current.querySelectorAll("button")];
      const at = buttons.indexOf(document.activeElement);
      event.preventDefault();
      buttons[(at + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus();
    }
  };

  /* Close on the backdrop only: the photo and every control keep the viewer open. */
  const onBackdrop = (event) => {
    if (event.target.closest("img, button, [data-keep]")) return;
    onClose();
  };

  if (!item) return null;
  // A titled item (district photos) shows its title with the description below;
  // others keep their single caption line.
  const caption = item.caption || item.alt || "";
  const description = item.description ?? item.caption ?? "";
  const multiple = items.length > 1;

  return createPortal(
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      onKeyDown={onKeyDown}
      onClick={onBackdrop}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const delta = e.changedTouches[0].clientX - (touch.current ?? 0);
        if (multiple && Math.abs(delta) > 50) step(delta < 0 ? 1 : -1);
      }}
      className="fixed inset-0 z-[70] flex cursor-zoom-out flex-col bg-deep/95 text-white"
    >
      <div className="flex items-center justify-between px-4 py-3 text-sm text-white/75">
        <span>{multiple ? `${index + 1} of ${items.length}` : ""}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photo viewer"
          className="flex size-11 items-center justify-center rounded-md hover:bg-white/10"
        >
          <X size={22} aria-hidden="true" />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
        <img
          src={imageUrl(item.image, 2000)}
          alt={item.alt || caption}
          onClick={(event) => event.stopPropagation()}
          className="max-h-full max-w-full cursor-default object-contain"
        />
        {multiple && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photo"
              className="absolute left-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-md bg-deep/30 hover:bg-deep/50"
            >
              <ChevronLeft size={24} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-md bg-deep/30 hover:bg-deep/50"
            >
              <ChevronRight size={24} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
      {item.title ? (
        <div data-keep className="mx-auto w-full max-w-2xl cursor-default px-5 pb-6 pt-4 text-center">
          <p className="flex items-center justify-center gap-3 text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-brass">
            <span aria-hidden="true" className="h-px w-6 bg-brass/60" />
            {item.placeHref ? (
              <Link to={item.placeHref} onClick={onClose} className="text-brass no-underline hover:underline">
                {item.place}
              </Link>
            ) : (
              item.place || "Photograph"
            )}
            <span aria-hidden="true" className="h-px w-6 bg-brass/60" />
          </p>
          <h2 className="mt-2 font-serif text-xl font-bold text-on-deep sm:text-2xl">{item.title}</h2>
          {description && (
            <p className="mt-1.5 text-sm leading-relaxed text-on-deep/70 sm:text-base">{description}</p>
          )}
        </div>
      ) : (
        <p data-keep className="min-h-14 cursor-default px-4 py-4 text-center text-sm text-white/85">
          {caption}
        </p>
      )}
    </div>,
    document.body
  );
}
