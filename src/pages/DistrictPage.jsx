import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, FileClock, Landmark, MapPin } from "lucide-react";
import Seo from "../components/ui/Seo";
import Img from "../components/ui/Img";
import Lightbox from "../components/ui/Lightbox";
import PageNav from "../components/layout/PageNav";
import PlaceImage from "../components/postings/PlaceImage";
import InitiativeModal from "../components/postings/InitiativeModal";
import { StatusChip } from "../components/postings/DistrictCard";
import { neighbours } from "../data/postings";

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "initiatives", label: "Initiatives" },
  { id: "photos", label: "Photos" },
];

/* A short, honest note where the data has nothing yet (see src/data/postings.js). */
function Pending({ children }) {
  return (
    <div className="flex items-start gap-4 rounded-[1.5rem] border border-dashed border-line-strong bg-surface/60 p-6 sm:p-8">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sunk text-mute">
        <FileClock size={19} aria-hidden="true" />
      </span>
      <p className="text-slate">{children}</p>
    </div>
  );
}

function SectionHead({ id, eyebrow, title, aside }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={`${id}-title`} className="mt-2 text-3xl sm:text-4xl lg:text-5xl">
          {title}
        </h2>
      </div>
      {aside}
    </div>
  );
}

function Hero({ posting }) {
  const { landmark } = posting;
  return (
    <header className="mx-auto max-w-page px-4 pt-6 sm:px-6 lg:pt-10">
      {/* Text on the left, the place's landmark on the right (stacked on small screens). */}
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-16">
        <div className="min-w-0 animate-rise">
          <div className="flex flex-wrap items-center gap-3">
            <StatusChip current={posting.current} />
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-mute">{posting.state}</span>
          </div>
          <h1 className="mt-5 text-[3rem] leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
            {posting.place}
          </h1>
          {posting.tagline && (
            <p lang="hi" className="mt-3 font-serif text-xl font-semibold text-brass-ink">
              {posting.tagline}
            </p>
          )}
          <p className="mt-5 flex items-start gap-2.5 text-lg font-semibold leading-snug text-ink">
            <Landmark size={19} aria-hidden="true" className="mt-1 shrink-0 text-brass" />
            {posting.designation}
          </p>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate">{posting.summary}</p>
          {posting.about && (
            <a
              href={posting.about.url}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-mute no-underline hover:text-ink"
            >
              Source: {posting.about.label} <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          )}

          <dl className="mt-8 grid grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-surface">
            {[
              ["District", posting.district],
              ["State", posting.state],
              ["Tenure", posting.current ? "Current" : "Earlier"],
            ].map(([term, value]) => (
              <div key={term} className="px-4 py-3.5 sm:px-5">
                <dt className="text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-mute">{term}</dt>
                <dd className="mt-1 truncate font-serif text-base font-bold text-ink sm:text-lg">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <figure className="animate-rise [animation-delay:120ms]">
          <div className="relative">
            {/* A fine bronze frame, offset behind the photograph only. */}
            <span
              aria-hidden="true"
              className="absolute -bottom-3 -left-3 hidden h-full w-full rounded-[2.25rem] border border-brass/40 sm:block"
            />
            <div className="relative overflow-hidden rounded-[2rem] shadow-lift ring-1 ring-line">
              <PlaceImage
                posting={posting}
                eager
                sizes="(min-width: 1024px) 54vw, 100vw"
                className="aspect-[4/3] w-full lg:aspect-[5/4]"
              />
              {landmark && (
                <span className="absolute bottom-4 left-4 inline-flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-full bg-deep/85 px-3.5 py-2 text-sm font-semibold text-on-deep">
                  <MapPin size={15} aria-hidden="true" className="shrink-0 text-brass" />
                  <span className="truncate">{landmark.name}</span>
                </span>
              )}
            </div>
          </div>
          {landmark?.credit && (
            <figcaption className="mt-5 text-xs text-mute sm:mt-6">
              Photo:{" "}
              <a
                href={landmark.credit.url}
                target="_blank"
                rel="noreferrer"
                className="underline-offset-2 hover:underline"
              >
                {landmark.credit.author}
              </a>
              ,{" "}
              <a
                href={landmark.credit.licenseUrl}
                target="_blank"
                rel="noreferrer"
                className="underline-offset-2 hover:underline"
              >
                {landmark.credit.license}
              </a>
              , via Wikimedia Commons
            </figcaption>
          )}
        </figure>
      </div>
    </header>
  );
}

function Breadcrumb({ place }) {
  return (
    <nav aria-label="Breadcrumb" className="min-w-0 shrink-0">
      <ol className="flex min-w-0 items-center gap-2 sm:gap-2.5">
        <li>
          <Link
            to="/postings"
            aria-label="Postings"
            className="group flex items-center gap-2.5 no-underline"
            title="All postings"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-navy text-on-navy shadow-[inset_0_1px_0_rgb(255_255_255/0.14)] transition-transform duration-300 group-hover:-translate-x-0.5">
              <Landmark size={17} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <span className="hidden text-sm font-semibold text-mute transition-colors group-hover:text-ink sm:inline">
              Postings
            </span>
          </Link>
        </li>
        <li aria-hidden="true" className="hidden text-brass sm:block">
          ·
        </li>
        <li
          aria-current="page"
          className="max-w-[5.5rem] truncate font-serif text-[0.9375rem] font-bold tracking-tight text-ink sm:max-w-[10rem] sm:text-base"
        >
          {place}
        </li>
      </ol>
    </nav>
  );
}

function Overview({ posting }) {
  const [lead, ...rest] = posting.overview;
  return (
    <section id="overview" aria-labelledby="overview-title" className="scroll-mt-24">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-16">
        <div>
          <SectionHead id="overview" eyebrow="Overview" title={`Work in ${posting.place}`} />
          <div className="mt-8 rounded-[1.5rem] border border-line bg-surface p-5 shadow-card">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-mute">Role</p>
            <p className="mt-1.5 font-serif text-lg font-bold leading-snug text-ink">{posting.designation}</p>
            <p className="mt-3 flex items-center gap-1.5 text-sm text-slate">
              <MapPin size={14} aria-hidden="true" className="text-brass" />
              {posting.place}, {posting.state}
            </p>
          </div>
        </div>
        <div className="max-w-read lg:pt-2">
          {lead ? (
            <>
              <p className="font-serif text-xl font-medium leading-relaxed text-ink sm:text-[1.4rem]">
                {lead}
              </p>
              <div className="mt-6 space-y-5 text-[1.0625rem] leading-[1.8] text-slate">
                {rest.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>
            </>
          ) : (
            <Pending>
              Served in {posting.place} as {posting.designation}. The account of the work from this posting is
              still to be added.
            </Pending>
          )}
        </div>
      </div>
    </section>
  );
}

function InitiativeCard({ initiative, featured, onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      className={`initiative-card group flex h-full w-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface p-2.5 text-left transition-[transform,box-shadow,border-color] duration-500 ease-calm hover:-translate-y-1 hover:border-line-strong ${featured ? "lg:flex-row" : ""}`}
    >
      <div className={`relative shrink-0 ${featured ? "lg:w-[56%]" : ""}`}>
        {initiative.image ? (
          <Img
            image={initiative.image}
            alt=""
            ratio="none"
            width={featured ? 1200 : 800}
            sizes={featured ? "(min-width: 1024px) 40vw, 100vw" : "(min-width: 1024px) 26vw, 100vw"}
            className={`aspect-[16/10] w-full rounded-[1.35rem] ${featured ? "lg:aspect-auto lg:h-full lg:min-h-[19rem]" : ""}`}
            imgClassName="transition-transform duration-[1200ms] ease-calm group-hover:scale-[1.05]"
          />
        ) : (
          <div className="deep-band aspect-[16/10] w-full rounded-[1.35rem]" aria-hidden="true" />
        )}
        {initiative.category && (
          <span className="absolute left-3 top-3 rounded-full bg-surface/95 px-3 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-brass-ink shadow-sm">
            {initiative.category}
          </span>
        )}
      </div>
      <div className={`flex flex-1 flex-col px-3 pb-3 pt-5 ${featured ? "lg:justify-center lg:px-8" : ""}`}>
        <h3 className={`leading-tight text-ink ${featured ? "text-2xl lg:text-3xl" : "text-xl"}`}>
          {initiative.title}
        </h3>
        <p className={`mt-2 text-slate ${featured ? "lg:text-lg" : "line-clamp-2 text-[0.9375rem]"}`}>
          {initiative.summary}
        </p>
        <span className="mt-auto flex items-center justify-between pt-6 text-sm font-bold text-ink">
          <span>Read the full story</span>
          <span className="flex size-9 items-center justify-center rounded-full bg-sunk text-ink transition-all duration-300 group-hover:bg-navy group-hover:text-on-navy">
            <ArrowUpRight
              size={16}
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </span>
        </span>
      </div>
    </button>
  );
}

function Initiatives({ posting, onOpen }) {
  const list = posting.initiatives;
  // A wide first card when it makes the last row of a three-column grid come out full.
  const featured = list.length >= 2 && list.length % 3 === 2;
  return (
    <section id="initiatives" aria-labelledby="initiatives-title" className="scroll-mt-24">
      <SectionHead
        id="initiatives"
        eyebrow="Initiatives"
        title={`What began in ${posting.place}`}
        aside={
          list.length > 0 && (
            <span className="text-sm font-semibold tabular-nums text-mute">
              {list.length} {list.length === 1 ? "initiative" : "initiatives"}
            </span>
          )
        }
      />
      <div className="mt-10">
        {list.length ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((initiative, i) => (
              <li key={initiative.slug} className={featured && i === 0 ? "sm:col-span-2" : ""}>
                <InitiativeCard
                  initiative={initiative}
                  featured={featured && i === 0}
                  onOpen={() => onOpen(initiative)}
                />
              </li>
            ))}
          </ul>
        ) : (
          <Pending>The initiatives from the posting in {posting.place} are still to be added.</Pending>
        )}
      </div>
    </section>
  );
}

function Photos({ posting }) {
  const [index, setIndex] = useState(-1);
  const photos = posting.photos;
  const items = photos.map((p) => ({ image: p.image, caption: p.caption, alt: p.caption }));
  // Six-column rhythm on large screens: two wide photographs, then three.
  const span = (i) => (i % 5 < 2 ? "lg:col-span-3" : "lg:col-span-2");
  return (
    <section id="photos" aria-labelledby="photos-title" className="scroll-mt-24">
      <SectionHead
        id="photos"
        eyebrow="Photos"
        title={`From the tenure in ${posting.place}`}
        aside={
          photos.length > 0 && (
            <span className="text-sm font-semibold tabular-nums text-mute">
              {photos.length} {photos.length === 1 ? "photograph" : "photographs"}
            </span>
          )
        }
      />
      <div className="mt-10">
        {photos.length ? (
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-6">
            {photos.map((photo, i) => (
              <li
                key={photo.image.secure_url}
                className={`${span(i)} ${photos.length % 2 === 1 && i === 0 ? "col-span-2" : ""}`}
              >
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Open photograph: ${photo.caption}`}
                  className="group relative block w-full overflow-hidden rounded-[1.35rem] text-left ring-1 ring-line"
                >
                  <Img
                    image={photo.image}
                    alt={photo.caption}
                    ratio={i % 5 < 2 ? "3 / 2" : "4 / 3"}
                    width={1200}
                    sizes="(min-width: 1024px) 50vw, 50vw"
                    imgClassName="transition-transform duration-[1200ms] ease-calm group-hover:scale-[1.05]"
                  />
                  <span className="absolute inset-0 bg-linear-to-t from-deep/80 via-deep/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <span className="absolute inset-x-0 bottom-0 hidden translate-y-2 p-4 text-sm font-semibold text-on-deep opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 sm:block">
                    {photo.caption}
                  </span>
                  <span className="absolute right-3 top-3 flex size-9 scale-90 items-center justify-center rounded-full bg-surface/95 text-ink opacity-0 shadow-sm transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
                    <Expand size={15} aria-hidden="true" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <Pending>Photographs from the tenure in {posting.place} are still to be added.</Pending>
        )}
      </div>
      <Lightbox items={items} index={index} onClose={() => setIndex(-1)} onIndex={setIndex} />
    </section>
  );
}

function Neighbour({ posting, direction }) {
  if (!posting) return <span className="hidden sm:block" />;
  const newer = direction === "newer";
  return (
    <Link
      to={`/postings/${posting.slug}`}
      className={`group flex flex-col rounded-[1.5rem] border border-line bg-surface p-5 no-underline shadow-card transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-line-strong sm:p-6 ${newer ? "sm:items-end sm:text-right" : ""}`}
    >
      <span className="inline-flex items-center gap-1.5 text-sm text-mute">
        {!newer && <ArrowLeft size={14} aria-hidden="true" />}
        {newer ? "Later posting" : "Earlier posting"}
        {newer && <ArrowRight size={14} aria-hidden="true" />}
      </span>
      <span className="mt-1 font-serif text-2xl font-bold text-ink group-hover:text-navy">
        {posting.place}
      </span>
      <span className="text-sm text-slate">{posting.designation}</span>
    </Link>
  );
}

/*
 * One posting's page, built entirely from src/data/postings.js.
 * `initiativeSlug` (from /postings/:slug/initiatives/:initiativeSlug) opens that
 * initiative straight away, so older links to initiative pages keep working.
 */
export default function DistrictPage({ posting, initiativeSlug }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(() => posting.initiatives.find((i) => i.slug === initiativeSlug) || null);
  const { newer, earlier } = neighbours(posting.slug);

  const close = () => {
    setOpen(null);
    if (initiativeSlug) navigate(`/postings/${posting.slug}`, { replace: true });
  };

  return (
    <>
      <Seo
        title={`${posting.place}: ${posting.designation}`}
        description={posting.overview[0] || posting.summary}
        image={posting.landmark?.image}
        path={`/postings/${posting.slug}`}
      />
      <Hero posting={posting} />

      <PageNav
        title={posting.place}
        lead={<Breadcrumb place={posting.place} />}
        label="On this page"
        items={SECTIONS}
        className="mt-12 lg:mt-16"
      />

      <div className="mx-auto min-h-[calc(100svh-3.75rem)] max-w-page space-y-24 px-4 pb-16 pt-14 sm:px-6 lg:space-y-32 lg:pt-20">
        <Overview posting={posting} />
        <Initiatives posting={posting} onOpen={setOpen} />
        <Photos posting={posting} />

        <nav aria-label="Other postings" className="grid gap-4 border-t border-line pt-10 sm:grid-cols-2">
          <Neighbour posting={earlier} direction="earlier" />
          <Neighbour posting={newer} direction="newer" />
        </nav>
      </div>

      <InitiativeModal key={open?.slug} initiative={open} place={posting.place} onClose={close} />
    </>
  );
}
