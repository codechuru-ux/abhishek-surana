import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

/* Section heading used across the home page: gold label, large title, "view all" pill. */
export default function SectionHead({ id, label, title, to, cta = "View all" }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{label}</p>
        <h2 id={id} className="reveal-heading mt-2 text-3xl sm:text-4xl">
          {title}
        </h2>
      </div>
      {to && (
        <Link
          to={to}
          className="sheen group inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong bg-surface px-5 text-sm font-semibold text-ink no-underline transition-colors hover:border-ink hover:bg-navy hover:text-on-navy"
        >
          {cta}
          <ArrowUpRight
            size={16}
            aria-hidden="true"
            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </Link>
      )}
    </div>
  );
}
