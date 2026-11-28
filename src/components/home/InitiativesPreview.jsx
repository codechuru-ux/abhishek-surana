import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin } from "lucide-react";
import Img from "../ui/Img";
import Reveal from "../ui/Reveal";
import SectionHead from "./SectionHead";

/* Opens the initiative's pop-up on its district page. */
const linkTo = (initiative) => `/postings/${initiative.districtSlug}/initiatives/${initiative.slug}`;

/* Columns for one card per district: a single wide card, or a grid. */
const GRID = { 1: "", 2: "md:grid-cols-2" };

function DistrictInitiative({ initiative, wide }) {
  const place = initiative.district?.name;
  return (
    <Link
      to={linkTo(initiative)}
      aria-label={`${place}: ${initiative.title}`}
      className={`group relative flex h-full flex-col justify-end overflow-hidden rounded-[1.75rem] bg-deep p-6 no-underline shadow-lift sm:p-9 ${wide ? "min-h-[24rem] md:min-h-[26rem]" : "min-h-[22rem]"}`}
    >
      {initiative.image && (
        <Img
          image={initiative.image}
          alt=""
          ratio="none"
          width={1400}
          sizes={wide ? "100vw" : "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"}
          className="!absolute inset-0"
          imgClassName="transition-transform duration-[1400ms] ease-calm group-hover:scale-[1.05]"
        />
      )}
      <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-deep via-deep/60 to-deep/10" />
      <span className="relative">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brass px-3 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-deep">
          <MapPin size={12} aria-hidden="true" />
          {place}
        </span>
        <span
          className={`mt-4 block font-serif font-bold leading-tight text-on-deep ${wide ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl"}`}
        >
          {initiative.title}
        </span>
        {initiative.tagline && (
          <span className={`mt-3 block text-on-deep/75 ${wide ? "max-w-xl sm:text-lg" : ""}`}>{initiative.tagline}</span>
        )}
        <span className="mt-6 inline-flex items-center gap-3 text-sm font-bold text-on-deep">
          <span className="flex size-10 items-center justify-center rounded-full bg-on-deep text-deep transition-transform duration-300 group-hover:rotate-45">
            <ArrowUpRight size={17} aria-hidden="true" />
          </span>
          Read the story
        </span>
      </span>
    </Link>
  );
}

/*
 * Initiatives on Home: GET /initiatives/latest (fetched by Home), exactly one
 * card per district, each that district's newest initiative, in the API's
 * order (current posting first). Set on a sand band so the page alternates.
 */
export default function InitiativesPreview({ initiatives = [] }) {
  if (!initiatives.length) return null;
  const wide = initiatives.length === 1;

  return (
    <section id="home-initiatives" aria-labelledby="initiatives-preview-title" className="mt-24 bg-sunk py-20 md:mt-32 md:py-28">
      <div className="mx-auto max-w-page px-4 sm:px-6">
        <SectionHead
          id="initiatives-preview-title"
          label="Initiatives"
          title="The latest from each district"
          to="/postings"
          cta="All postings"
        />
        <ul className={`mt-10 grid gap-5 ${GRID[initiatives.length] ?? "md:grid-cols-2 lg:grid-cols-3"}`}>
          {initiatives.map((initiative, i) => (
            <Reveal as="li" key={initiative.id} from={wide ? "wipe" : "up"} delay={i * 110}>
              <DistrictInitiative initiative={initiative} wide={wide} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
