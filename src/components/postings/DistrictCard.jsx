import { Link } from "react-router-dom";
import { ArrowRight, Landmark, MapPin } from "lucide-react";
import PlaceImage from "./PlaceImage";

/* "Current" / "Earlier" (the API's tenure). */
export function StatusChip({ current, className = "" }) {
  return current ? (
    <span
      className={`inline-flex items-center gap-2 rounded-full bg-brass-soft px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-brass-ink ${className}`}
    >
      <span className="relative flex size-1.5" aria-hidden="true">
        <span className="absolute inset-0 animate-ping rounded-full bg-brass opacity-70" />
        <span className="relative size-1.5 rounded-full bg-brass" />
      </span>
      Current posting
    </span>
  ) : (
    <span
      className={`inline-flex items-center rounded-full border border-line px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-mute ${className}`}
    >
      Earlier posting
    </span>
  );
}

/* One posting on the Postings page (a district from GET /districts): text left, hero image right. */
export default function DistrictCard({ district: posting, index }) {
  return (
    <Link
      to={`/postings/${posting.slug}`}
      aria-label={`${posting.name}: ${posting.designation}`}
      className="district-card group relative grid overflow-hidden rounded-[2rem] border border-line p-2.5 no-underline transition-[transform,box-shadow,border-color] duration-500 ease-calm hover:-translate-y-1 hover:border-line-strong sm:p-3 md:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)] md:p-3.5"
    >
      <div className="order-2 flex min-w-0 flex-col px-3.5 pb-4 pt-5 sm:px-6 sm:pb-6 sm:pt-7 md:order-1 md:px-8 md:py-8 lg:px-10 lg:py-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-serif text-sm font-bold tabular-nums text-brass">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
          <StatusChip current={posting.isCurrent} />
        </div>

        <h2 className="mt-5 text-[2.25rem] leading-[1.02] tracking-tight text-ink transition-colors duration-300 group-hover:text-navy sm:text-5xl lg:text-[3.5rem]">
          {posting.name}
        </h2>
        <p className="mt-3 flex items-start gap-2 text-[0.9375rem] font-semibold leading-snug text-brass-ink">
          <Landmark size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
          {posting.designation}
        </p>
        {(posting.tagline || posting.description) && (
          <p className="mt-4 line-clamp-3 max-w-xl whitespace-pre-line text-base leading-relaxed text-slate">
            {posting.tagline || posting.description}
          </p>
        )}

        <span className="mt-7 inline-flex items-center gap-3 text-sm font-bold text-ink md:mt-auto md:pt-8">
          <span className="flex size-10 items-center justify-center rounded-full border border-line-strong text-ink transition-all duration-300 group-hover:border-navy group-hover:bg-navy group-hover:text-on-navy">
            <ArrowRight
              size={17}
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-0.5"
            />
          </span>
          <span className="relative">
            Explore the posting
            <span
              aria-hidden="true"
              className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-brass transition-transform duration-500 ease-calm group-hover:scale-x-100"
            />
          </span>
        </span>
      </div>

      <div className="relative order-1 md:order-2">
        <PlaceImage
          district={posting}
          sizes="(min-width: 768px) 46vw, 100vw"
          className="relative aspect-[16/10] h-full w-full rounded-[1.5rem] md:aspect-auto md:min-h-[21rem]"
          imgClassName="md:absolute md:inset-0 transition-transform duration-[1200ms] ease-calm group-hover:scale-[1.04]"
        />
        {posting.state && (
          <span className="absolute bottom-3 left-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-full bg-deep/85 px-3 py-1.5 text-xs font-semibold text-on-deep">
            <MapPin size={13} aria-hidden="true" className="shrink-0 text-brass" />
            <span className="truncate">{posting.state}</span>
          </span>
        )}
      </div>
    </Link>
  );
}
