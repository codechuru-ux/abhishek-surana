import { useEffect, useEffectEvent } from "react";

/* Runs `onFrame` now and then at most once per frame while the page scrolls or resizes. */
export default function useScrollFrame(onFrame) {
  const run = useEffectEvent(onFrame);

  useEffect(() => {
    let frame = 0;
    const tick = () => {
      frame = 0;
      run();
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(tick);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
}
