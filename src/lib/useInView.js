import { useEffect, useRef, useState } from "react";

/* True once the element has entered the screen. Works in every browser, unlike CSS scroll timelines. */
export default function useInView(rootMargin = "0px 0px -8% 0px") {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (seen || !ref.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), {
      rootMargin,
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [seen, rootMargin]);

  return [ref, seen];
}
