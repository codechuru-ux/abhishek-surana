/* Typographic monogram used as the site mark. */
export default function Monogram({ size = 36, className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full bg-deep font-serif font-bold ring-1 ring-white/10 font-semibold tracking-wide text-on-deep after:absolute after:bottom-[18%] after:h-[2px] after:w-[30%] after:rounded-full after:bg-brass ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.4, paddingBottom: size * 0.08 }}
    >
      AS
    </span>
  );
}
