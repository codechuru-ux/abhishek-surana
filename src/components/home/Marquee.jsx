import { useDistricts } from "../../lib/shared";

/* Slow ticker of the places served (GET /districts). Decorative: the same list is on the Postings page. */
export default function Marquee() {
  const { data } = useDistricts();
  const places = (data || []).map((d) => d.name);
  if (places.length < 2) return null;
  const row = Array.from({ length: Math.ceil(8 / places.length) }, () => places).flat();

  return (
    <div aria-hidden="true" className="marquee mt-10 overflow-hidden border-y border-line py-5 md:mt-14">
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {row.map((place, i) => (
              <span key={`${copy}-${i}`} className="flex items-center">
                <span
                  className={`whitespace-nowrap px-6 font-serif text-3xl font-bold uppercase tracking-tight sm:text-5xl ${i % 2 ? "text-transparent [-webkit-text-stroke:1px_var(--color-ink)]" : "text-ink"}`}
                >
                  {place}
                </span>
                <span className="inline-block animate-[spin_8s_linear_infinite] text-2xl text-brass">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
