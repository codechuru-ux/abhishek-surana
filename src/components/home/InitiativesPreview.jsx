import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin } from "lucide-react";
import Img from "../ui/Img";
import Reveal from "../ui/Reveal";
import SectionHead from "./SectionHead";
import { POSTINGS } from "../../data/postings";

/* The first initiatives across postings, newest posting first. Data: src/data/postings.js. */
const PICKS = POSTINGS.flatMap((posting) =>
  posting.initiatives.map((initiative) => ({ initiative, posting }))
).slice(0, 3);

const linkTo = ({ posting, initiative }) => `/postings/${posting.slug}/initiatives/${initiative.slug}`;

function Feature({ pick }) {
  const { initiative, posting } = pick;
  return (
    <Link
      to={linkTo(pick)}
      className="group relative flex h-full min-h-[24rem] flex-col justify-end overflow-hidden rounded-[1.75rem] bg-deep p-6 no-underline shadow-lift sm:p-9"
    >
      <Img
        image={initiative.image}
        alt=""
        ratio="none"
        width={1400}
        sizes="(min-width: 1024px) 55vw, 100vw"
        className="!absolute inset-0"
        imgClassName="transition-transform duration-[1400ms] ease-calm group-hover:scale-[1.05]"
      />
      <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-deep via-deep/55 to-deep/5" />
      <span className="relative">
        <span className="inline-flex items-center gap-2 rounded-full bg-brass px-3 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-deep">
          {initiative.category}
        </span>
        <span className="mt-4 block font-serif text-3xl font-bold leading-tight text-on-deep sm:text-4xl">
          {initiative.title}
        </span>
        <span className="mt-3 block max-w-lg text-on-deep/75 sm:text-lg">{initiative.summary}</span>
        <span className="mt-6 inline-flex items-center gap-3 text-sm font-bold text-on-deep">
          <span className="flex size-10 items-center justify-center rounded-full bg-on-deep text-deep transition-transform duration-300 group-hover:rotate-45">
            <ArrowUpRight size={17} aria-hidden="true" />
          </span>
          Read the story
          <span className="inline-flex items-center gap-1 font-semibold text-on-deep/60">
            <MapPin size={13} aria-hidden="true" /> {posting.place}
          </span>
        </span>
      </span>
    </Link>
  );
}

function Companion({ pick }) {
  const { initiative, posting } = pick;
  return (
    <Link
      to={linkTo(pick)}
      className="initiative-card group grid h-full grid-cols-[7.5rem_minmax(0,1fr)] items-stretch gap-4 rounded-[1.5rem] border border-line p-2.5 no-underline transition-[transform,box-shadow] duration-500 ease-calm hover:-translate-y-1 sm:grid-cols-[10rem_minmax(0,1fr)]"
    >
      <Img
        image={initiative.image}
        alt=""
        ratio="none"
        width={500}
        sizes="10rem"
        className="h-full min-h-[8.5rem] rounded-[1.1rem]"
        imgClassName="transition-transform duration-[1200ms] ease-calm group-hover:scale-[1.07]"
      />
      <span className="flex min-w-0 flex-col py-2 pr-2">
        <span className="text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-brass-ink">
          {initiative.category} · {posting.place}
        </span>
        <span className="mt-1.5 font-serif text-xl font-bold leading-snug text-ink">{initiative.title}</span>
        <span className="mt-1.5 line-clamp-2 text-sm text-slate">{initiative.summary}</span>
        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-bold text-ink">
          Read the story
          <ArrowUpRight
            size={15}
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </span>
      </span>
    </Link>
  );
}

/* Initiatives on Home, on a sand band so the page alternates its surfaces. */
export default function InitiativesPreview() {
  if (!PICKS.length) return null;
  const [first, ...rest] = PICKS;
  const home = first.posting;

  return (
    <section aria-labelledby="initiatives-preview-title" className="mt-24 bg-sunk py-20 md:mt-32 md:py-28">
      <div className="mx-auto max-w-page px-4 sm:px-6">
        <SectionHead
          id="initiatives-preview-title"
          label="Initiatives"
          title="Work that began in the district"
          to={`/postings/${home.slug}#initiatives`}
          cta={`All initiatives in ${home.place}`}
        />
        <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <Reveal from="wipe" className="h-full">
            <Feature pick={first} />
          </Reveal>
          <ul className="grid gap-5">
            {rest.map((pick, i) => (
              <Reveal as="li" key={pick.initiative.slug} from="right" delay={120 + i * 120}>
                <Companion pick={pick} />
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
