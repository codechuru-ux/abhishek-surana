import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Reveal from "../ui/Reveal";
import SectionHead from "./SectionHead";
import PlaceImage from "../postings/PlaceImage";
import { useDistricts } from "../../lib/shared";

/* The posting journey on Home: every place (GET /districts, current first), joined by one bronze route. */
export default function JourneyPreview() {
  const { data } = useDistricts();
  const ROUTE = data || [];
  if (!ROUTE.length) return null;
  return (
    <section
      id="home-postings"
      aria-labelledby="journey-preview-title"
      className="mx-auto mt-24 max-w-page px-4 sm:px-6 md:mt-32"
    >
      <SectionHead
        id="journey-preview-title"
        label="Postings"
        title="A journey across Rajasthan"
        to="/postings"
        cta="All postings"
      />
      <p className="mt-4 max-w-2xl text-lg text-slate">
        Every posting, current first: each place has its own page with the work, initiatives and photographs
        from that time.
      </p>

      {/* As wide as its cards (centred), never wider than the page. */}
      <div className="relative mx-auto mt-10 w-full lg:w-fit lg:max-w-full">
        {/* The route: a hairline with a stop above each card (wide screens). */}
        <div aria-hidden="true" className="absolute inset-x-[8%] top-3 hidden h-px bg-line-strong lg:block">
          <span className="reveal-grow absolute inset-0 origin-left bg-linear-to-r from-brass/30 via-brass to-brass" />
        </div>

        {/* Phones and tablets: as many ~10rem columns as fit. Wide screens: one row of
            up to six stops, each at most 15rem, so one or two postings stay card-sized. */}
        <ol
          style={{ "--stops": Math.min(ROUTE.length, 6) }}
          className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,9.5rem),1fr))] gap-3 sm:gap-4 lg:grid-cols-[repeat(var(--stops),minmax(0,15rem))]"
        >
          {ROUTE.map((posting, i) => (
            <Reveal as="li" key={posting.id} delay={i * 80} className="min-w-0">
              <span
                aria-hidden="true"
                className={`mx-auto mb-5 hidden size-6 items-center justify-center rounded-full border text-[0.625rem] font-bold tabular-nums lg:flex ${posting.isCurrent ? "border-brass bg-brass text-deep shadow-[0_0_0_6px_rgb(182_138_86/0.18)]" : "border-line-strong bg-paper text-mute"}`}
              >
                {i + 1}
              </span>
              <Link
                to={`/postings/${posting.slug}`}
                className={`group relative block overflow-hidden rounded-[1.5rem] no-underline shadow-card transition-[transform,box-shadow] duration-500 ease-calm hover:-translate-y-1.5 hover:shadow-lift ${posting.isCurrent ? "ring-2 ring-brass ring-offset-2 ring-offset-paper" : ""}`}
              >
                <PlaceImage
                  district={posting}
                  caption={false}
                  sizes="(min-width: 1024px) 15rem, (min-width: 640px) 33vw, 50vw"
                  className="aspect-[3/4] w-full"
                  imgClassName="transition-transform duration-[1200ms] ease-calm group-hover:scale-[1.07]"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-t from-deep/90 via-deep/25 to-transparent"
                />
                {posting.isCurrent && (
                  <span className="absolute left-3 top-3 rounded-full bg-brass px-2.5 py-1 text-[0.625rem] font-bold uppercase tracking-[0.14em] text-deep">
                    Now
                  </span>
                )}
                <span className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-surface/90 text-ink opacity-0 transition-all duration-300 group-hover:opacity-100">
                  <ArrowUpRight size={15} aria-hidden="true" />
                </span>
                <span className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                  <span className="mb-1 block text-[0.625rem] font-bold uppercase tracking-[0.14em] text-brass">
                    {posting.state} · {posting.tenure}
                  </span>
                  <span className="block break-words font-serif text-lg font-bold leading-tight text-on-deep sm:text-xl">
                    {posting.name}
                  </span>
                  <span className="mt-1 line-clamp-2 block text-xs leading-snug text-on-deep/70">
                    {posting.designation}
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
