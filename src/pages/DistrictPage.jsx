import { useEffect } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Camera,
  History,
  Landmark,
  Lightbulb,
  MapPin,
  ScrollText,
} from "lucide-react";
import Seo from "../components/ui/Seo";
import Button from "../components/ui/Button";
import PageNav from "../components/layout/PageNav";
import PlaceImage from "../components/postings/PlaceImage";
import PhotoGrid, { Pending } from "../components/postings/PhotoGrid";
import InitiativeModal from "../components/postings/InitiativeModal";
import { StatusChip } from "../components/postings/DistrictCard";
import { ErrorState, PageSkeleton, Skeleton } from "../components/ui/States";
import NotFound from "./NotFound";
import useFetch from "../lib/useFetch";
import usePaged from "../lib/usePaged";
import { useDistricts } from "../lib/shared";
import {
  getDistrict,
  getDistrictInitiative,
  getDistrictInitiatives,
  getDistrictPhotos,
} from "../services/public";

/* Every district page has these three sections, even before anything is uploaded. */
const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "initiatives", label: "Initiatives" },
  { id: "photos", label: "Photos" },
];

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

const Count = ({ n, one, many }) =>
  n > 0 && (
    <span className="text-sm font-semibold tabular-nums text-mute">
      {n} {n === 1 ? one : many}
    </span>
  );

/* Name, tagline, designation, description; the hero image on the right. */
function Hero({ district }) {
  return (
    <header className="mx-auto max-w-page px-4 pt-6 sm:px-6 lg:pt-10">
      {/* Text on the left, the hero image on the right (stacked on small screens). */}
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-16">
        <div className="min-w-0 animate-rise">
          <div className="flex flex-wrap items-center gap-3">
            <StatusChip current={district.isCurrent} />
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-mute">{district.state}</span>
          </div>
          <h1 className="mt-5 text-[3rem] leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
            {district.name}
          </h1>
          {district.tagline && (
            <p className="mt-3 font-serif text-xl font-semibold text-brass-ink">{district.tagline}</p>
          )}
          <p className="mt-5 flex items-start gap-2.5 text-lg font-semibold leading-snug text-ink">
            <Landmark size={19} aria-hidden="true" className="mt-1 shrink-0 text-brass" />
            {district.designation}
          </p>
          {district.description && (
            <p className="mt-4 line-clamp-4 max-w-xl whitespace-pre-line text-lg leading-relaxed text-slate">
              {district.description}
            </p>
          )}

          <dl className="mt-8 grid grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-surface">
            {[
              ["District", district.name],
              ["State", district.state],
              ["Tenure", district.tenure],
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
            {/* A fine bronze frame, offset behind the image only. */}
            <span
              aria-hidden="true"
              className="absolute -bottom-3 -left-3 hidden h-full w-full rounded-[2.25rem] border border-brass/40 sm:block"
            />
            <div className="relative overflow-hidden rounded-[2rem] shadow-lift ring-1 ring-line">
              <PlaceImage
                district={district}
                eager
                sizes="(min-width: 1024px) 54vw, 100vw"
                className="aspect-[4/3] w-full lg:aspect-[5/4]"
              />
            </div>
          </div>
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

/* One overview block: a small label with an icon, then its content. */
function InfoCard({ icon: Icon, label, tone = "light", className = "", children }) {
  const deep = tone === "deep";
  return (
    <div
      className={`relative overflow-hidden rounded-[1.5rem] p-6 sm:p-7 ${deep ? "deep-band" : "border border-line bg-surface shadow-card"} ${className}`}
    >
      <p
        className={`flex items-center gap-2.5 text-[0.6875rem] font-bold uppercase tracking-[0.14em] ${deep ? "text-on-deep/60" : "text-mute"}`}
      >
        <span
          className={`flex size-8 items-center justify-center rounded-full ${deep ? "bg-brass text-deep" : "bg-brass-soft text-brass-ink"}`}
        >
          <Icon size={15} aria-hidden="true" />
        </span>
        {label}
      </p>
      <div className="mt-4">{children}</div>
    </div>
  );
}

/*
 * The posting's own details, laid out as cards. Only the fields the API has
 * (district name, state, tagline, designation, description, tenure), shown in
 * different ways; nothing is added to them.
 */
function Overview({ overview }) {
  const current = overview.tenure === "Current";
  return (
    <section id="overview" aria-labelledby="overview-title" className="scroll-mt-24">
      <SectionHead id="overview" eyebrow="Overview" title={overview.districtName} />
      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        <InfoCard icon={MapPin} label="The district" tone="deep" className="lg:col-span-2">
          <p className="font-serif text-3xl font-bold leading-tight text-on-deep sm:text-4xl">
            {overview.districtName}
          </p>
          {overview.tagline && (
            <p className="mt-3 font-serif text-xl font-medium leading-relaxed text-brass">
              {overview.tagline}
            </p>
          )}
          <p className="mt-5 text-sm font-semibold uppercase tracking-[0.14em] text-on-deep/60">
            {overview.state}
          </p>
        </InfoCard>

        <InfoCard icon={Landmark} label="Posting">
          <p className="font-serif text-xl font-bold leading-snug text-ink">{overview.designation}</p>
          <p className="mt-2 text-sm text-slate">
            {overview.districtName}, {overview.state}
          </p>
        </InfoCard>

        <InfoCard icon={ScrollText} label={`About ${overview.districtName}`} className="lg:col-span-2">
          <p className="max-w-read whitespace-pre-line text-[1.0625rem] leading-[1.8] text-slate">
            {overview.description}
          </p>
        </InfoCard>

        <InfoCard icon={current ? BadgeCheck : History} label="Tenure">
          <p className="flex items-center gap-2.5 font-serif text-2xl font-bold text-ink">
            <span
              aria-hidden="true"
              className={`size-2.5 rounded-full ${current ? "bg-success" : "bg-mute"}`}
            />
            {overview.tenure}
          </p>
          <p className="mt-2 text-sm text-slate">{current ? "The current posting" : "An earlier posting"}</p>
        </InfoCard>
      </div>
    </section>
  );
}

/* A text-only card: title and tagline. The image and full description open in the pop-up. */
function InitiativeCard({ initiative, onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      className="initiative-card initiative-text-card group relative flex h-full w-full flex-col overflow-hidden rounded-[1.5rem] border border-line p-6 text-left transition-[transform,box-shadow,border-color] duration-500 ease-calm hover:-translate-y-1 hover:border-brass/50 sm:p-7"
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-linear-to-r from-brass to-brass/30 transition-transform duration-700 ease-calm group-hover:scale-x-100"
      />
      <h3 className="font-serif text-[1.375rem] font-bold leading-snug text-ink">{initiative.title}</h3>
      <p className="mt-3 text-[0.9375rem] leading-relaxed text-slate">{initiative.tagline}</p>
      <span className="mt-auto flex justify-end pt-7">
        <span className="flex size-10 items-center justify-center rounded-full border border-line-strong text-ink transition-all duration-300 group-hover:border-navy group-hover:bg-navy group-hover:text-on-navy">
          <ArrowUpRight
            size={17}
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </span>
      </span>
    </button>
  );
}

function Initiatives({ district, list, onOpen }) {
  return (
    <section id="initiatives" aria-labelledby="initiatives-title" className="scroll-mt-24">
      <SectionHead
        id="initiatives"
        eyebrow="Initiatives"
        title={`What began in ${district.name}`}
        aside={<Count n={list.meta?.total || 0} one="initiative" many="initiatives" />}
      />
      <div className="mt-10">
        {list.loading ? (
          <div
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            role="status"
            aria-label="Loading initiatives"
          >
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-48 rounded-[1.5rem]" />
            ))}
          </div>
        ) : list.error ? (
          <ErrorState error={list.error} onRetry={list.reload} />
        ) : list.items.length ? (
          <>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {list.items.map((initiative) => (
                <li key={initiative.id}>
                  <InitiativeCard initiative={initiative} onOpen={() => onOpen(initiative)} />
                </li>
              ))}
            </ul>
            {list.hasMore && (
              <div className="mt-8 text-center">
                <Button variant="secondary" onClick={list.loadMore} disabled={list.more}>
                  {list.more ? "Loading…" : "Show more"}
                </Button>
              </div>
            )}
          </>
        ) : (
          <Pending title="Yet to be uploaded" icon={Lightbulb}>
            Initiatives from {district.name} will appear here.
          </Pending>
        )}
      </div>
    </section>
  );
}

function Photos({ district, list }) {
  return (
    <section id="photos" aria-labelledby="photos-title" className="scroll-mt-24">
      <SectionHead
        id="photos"
        eyebrow="Photos"
        title={`From the tenure in ${district.name}`}
        aside={<Count n={list.meta?.total || 0} one="photograph" many="photographs" />}
      />
      <div className="mt-10">
        {list.loading ? (
          <div
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 2xl:grid-cols-5"
            role="status"
            aria-label="Loading photographs"
          >
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="aspect-[4/3] rounded-[1.35rem]" />
            ))}
          </div>
        ) : list.error ? (
          <ErrorState error={list.error} onRetry={list.reload} />
        ) : (
          <PhotoGrid
            photos={list.items}
            emptyTitle="Photos coming soon"
            emptyIcon={Camera}
            emptyText={`Photographs from the tenure in ${district.name} will appear here.`}
            onMore={list.hasMore ? list.loadMore : undefined}
            loadingMore={list.more}
          />
        )}
      </div>
    </section>
  );
}

function Neighbour({ district, label, align }) {
  if (!district) return <span className="hidden sm:block" />;
  const right = align === "right";
  return (
    <Link
      to={`/postings/${district.slug}`}
      className={`group flex flex-col rounded-[1.5rem] border border-line bg-surface p-5 no-underline shadow-card transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-line-strong sm:p-6 ${right ? "sm:items-end sm:text-right" : ""}`}
    >
      <span className="inline-flex items-center gap-1.5 text-sm text-mute">
        {!right && <ArrowLeft size={14} aria-hidden="true" />}
        {label}
        {right && <ArrowRight size={14} aria-hidden="true" />}
      </span>
      <span className="mt-1 font-serif text-2xl font-bold text-ink group-hover:text-navy">
        {district.name}
      </span>
      <span className="text-sm text-slate">{district.designation}</span>
    </Link>
  );
}

/*
 * One posting's page (GET /districts/:slug). The address
 * /postings/:slug/initiatives/:initiativeSlug opens that initiative over the page:
 * the address is the single source of truth for the pop-up.
 */
function DistrictView({ district, initiativeSlug }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { slug } = district;

  const initiatives = usePaged((page) => getDistrictInitiatives(slug, { page, limit: 60 }), [slug]);
  const photos = usePaged((page) => getDistrictPhotos(slug, { page, limit: 24 }), [slug]);

  // The initiative in the address: from the list when it is there, otherwise fetched.
  const fromList = initiatives.items.find((i) => i.slug === initiativeSlug);
  const opened = useFetch(
    () =>
      !initiativeSlug
        ? Promise.resolve(null)
        : fromList
          ? Promise.resolve(fromList)
          : getDistrictInitiative(slug, initiativeSlug),
    [slug, initiativeSlug]
  );

  // An initiative that does not exist: close it and show the page.
  useEffect(() => {
    if (opened.error?.status === 404)
      navigate(`/postings/${slug}`, { replace: true, preventScrollReset: true });
  }, [opened.error, navigate, slug]);

  const open = (initiative) =>
    navigate(`/postings/${slug}/initiatives/${initiative.slug}`, {
      state: { fromCard: true },
      preventScrollReset: true,
    });
  const close = () =>
    location.state?.fromCard
      ? navigate(-1)
      : navigate(`/postings/${slug}`, { replace: true, preventScrollReset: true });

  const { data: districts } = useDistricts();
  const list = districts || [];
  const at = list.findIndex((d) => d.slug === slug);
  const previous = at > 0 ? list[at - 1] : null;
  const next = at >= 0 && at < list.length - 1 ? list[at + 1] : null;

  return (
    <>
      <Seo
        title={`${district.name}: ${district.designation}`}
        description={district.tagline || district.description}
        image={district.heroImage}
        path={`/postings/${slug}`}
      />
      <Hero district={district} />

      <PageNav
        title={district.name}
        lead={<Breadcrumb place={district.name} />}
        label="On this page"
        items={SECTIONS}
        className="mt-12 lg:mt-16"
      />

      <div className="mx-auto min-h-[calc(100svh-3.75rem)] max-w-page space-y-24 px-4 pb-16 pt-14 sm:px-6 lg:space-y-32 lg:pt-20">
        <Overview overview={district.overview} />
        <Initiatives district={district} list={initiatives} onOpen={open} />
        <Photos district={district} list={photos} />

        {(previous || next) && (
          <nav aria-label="Other postings" className="grid gap-4 border-t border-line pt-10 sm:grid-cols-2">
            <Neighbour district={previous} label="Previous posting" />
            <Neighbour district={next} label="Next posting" align="right" />
          </nav>
        )}
      </div>

      <InitiativeModal
        key={opened.data?.id}
        initiative={initiativeSlug ? opened.data : null}
        place={district.name}
        onClose={close}
      />
    </>
  );
}

export default function DistrictPage() {
  const { slug, initiativeSlug } = useParams();
  const { data: district, loading, error, reload } = useFetch(() => getDistrict(slug), [slug]);

  if (loading) return <PageSkeleton />;
  if (error?.status === 404) return <NotFound />;
  if (error)
    return (
      <div className="mx-auto max-w-page px-4 py-16">
        <ErrorState error={error} onRetry={reload} />
      </div>
    );
  return <DistrictView key={slug} district={district} initiativeSlug={initiativeSlug} />;
}
