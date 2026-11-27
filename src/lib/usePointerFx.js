import { useEffect } from "react";

/*
 * Mouse effects for an area: cards marked data-fx get a spotlight (--mx, --my)
 * and a gentle 3D tilt (--rx, --ry). Off on touch screens and with reduced motion.
 */
export default function usePointerFx(ref) {
  useEffect(() => {
    const root = ref.current;
    const ok = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    if (!root || !ok.matches) return undefined;

    let frame = 0;
    let last = null;
    const onMove = (event) => {
      const card = event.target.closest?.("[data-fx]");
      if (last && last !== card) reset(last);
      last = card;
      if (!card || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = card.getBoundingClientRect();
        const x = (event.clientX - r.left) / r.width;
        const y = (event.clientY - r.top) / r.height;
        const tilt = Number(card.dataset.fx) || 0;
        card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        card.style.setProperty("--rx", `${((0.5 - y) * tilt).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${((x - 0.5) * tilt).toFixed(2)}deg`);
      });
    };
    const reset = (card) => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    };
    const onLeave = () => last && reset(last);

    root.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, [ref]);
}
