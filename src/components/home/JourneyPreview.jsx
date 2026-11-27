import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Reveal from "../ui/Reveal";
import SectionHead from "./SectionHead";
import PlaceImage from "../postings/PlaceImage";
import { POSTINGS } from "../../data/postings";

/* Career order (the data lists the newest first): the route reads left to right, ending now. */
const ROUTE = [...POSTINGS].reverse();

/* The posting journey on Home: every place, joined by one bronze route. Data: src/data/postings.js. */
export default function JourneyPreview() {
  return (
    <section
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
        From training in Bikaner to the Collectorate in Churu: each place has its own page with the work,
        initiatives and photographs from that time.
      </p>

      <div className="relative mt-10">
        {/* The route: a hairline with a stop above each card (wide screens). */}
        <div aria-hidden="true" className="absolute inset-x-[8%] top-3 hidden h-px bg-line-strong lg:block">
          <span className="reveal-grow absolute inset-0 origin-left bg-linear-to-r from-brass/30 via-brass to-brass" />
        </div>

        <ol className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
          {ROUTE.map((posting, i) => (
            <Reveal
              as="li"
              key={posting.slug}
              delay={i * 80}
              className="w-[15.5rem] shrink-0 snap-start sm:w-[17rem] lg:w-auto"
            >
              <span
                aria-hidden="true"
                className={`mx-auto mb-5 hidden size-6 items-center justify-center rounded-full border text-[0.625rem] font-bold tabular-nums lg:flex ${posting.current ? "border-brass bg-brass text-deep shadow-[0_0_0_6px_rgb(182_138_86/0.18)]" : "border-line-strong bg-paper text-mute"}`}
              >
                {i + 1}
              </span>
              <Link
                to={`/postings/${posting.slug}`}
                className={`group relative block overflow-hidden rounded-[1.5rem] no-underline shadow-card transition-[transform,box-shadow] duration-500 ease-calm hover:-translate-y-1.5 hover:shadow-lift ${posting.current ? "ring-2 ring-brass ring-offset-2 ring-offset-paper" : ""}`}
              >
                <PlaceImage
                  posting={posting}
                  sizes="(min-width: 1024px) 16vw, 17rem"
                  className="aspect-[3/4] w-full"
                  imgClassName="transition-transform duration-[1200ms] ease-calm group-hover:scale-[1.07]"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-t from-deep/90 via-deep/25 to-transparent"
                />
                {posting.current && (
                  <span className="absolute left-3 top-3 rounded-full bg-brass px-2.5 py-1 text-[0.625rem] font-bold uppercase tracking-[0.14em] text-deep">
                    Now
                  </span>
                )}
                <span className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-surface/90 text-ink opacity-0 transition-all duration-300 group-hover:opacity-100">
                  <ArrowUpRight size={15} aria-hidden="true" />
                </span>
                <span className="absolute inset-x-0 bottom-0 p-4">
                  <span className="block font-serif text-xl font-bold leading-tight text-on-deep">
                    {posting.place}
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
