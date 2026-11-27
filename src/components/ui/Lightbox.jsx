import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { imageUrl } from "../../lib/media";

/*
 * Full-screen photo viewer: Esc closes, arrow keys and swipes move,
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

  if (!item) return null;
  const caption = item.caption || item.alt || "";
  const multiple = items.length > 1;

  return createPortal(
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      onKeyDown={onKeyDown}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const delta = e.changedTouches[0].clientX - (touch.current ?? 0);
        if (multiple && Math.abs(delta) > 50) step(delta < 0 ? 1 : -1);
      }}
      className="fixed inset-0 z-[70] flex flex-col bg-deep/95 text-white"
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
          className="max-h-full max-w-full object-contain"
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
      <p className="min-h-14 px-4 py-4 text-center text-sm text-white/85">{caption}</p>
    </div>,
    document.body
  );
}
