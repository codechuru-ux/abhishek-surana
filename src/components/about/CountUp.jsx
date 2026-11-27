import { useEffect, useState } from "react";
import useInView from "../../lib/useInView";

/* Runs a number from `from` to `to` once it is on screen. Screen readers get the final text. */
export default function CountUp({ from, to, prefix = "", duration = 1800 }) {
  const [ref, seen] = useInView();
  const [value, setValue] = useState(from);

  useEffect(() => {
    if (!seen) return undefined;
    const ms = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : duration;
    let frame;
    const start = performance.now();
    const step = (now) => {
      const t = ms ? Math.min(1, (now - start) / ms) : 1;
      const eased = 1 - Math.pow(1 - t, 4);
      setValue(Math.round(from + (to - from) * eased));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [seen, from, to, duration]);

  return (
    <span ref={ref}>
      <span className="sr-only">
        {prefix}
        {to}
      </span>
      <span aria-hidden="true" className="tabular-nums">
        {prefix}
        {value}
      </span>
    </span>
  );
}
