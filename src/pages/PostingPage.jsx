import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import Seo from "../components/ui/Seo";
import Img from "../components/ui/Img";
import Section from "../components/ui/Section";
import PreviewBanner from "../components/ui/PreviewBanner";
import { ErrorState, PageSkeleton } from "../components/ui/States";
import Breadcrumb from "../components/posting/Breadcrumb";
import PageNav from "../components/layout/PageNav";
import {
  Overview,
  Work,
  InitiativeCards,
  PhotoGallery,
  Videos,
  Links,
  Documents,
  Testimonials,
  Writings,
  CustomSection,
} from "../components/posting/Sections";
import { CurrentBadge } from "./Postings";
import NotFound from "./NotFound";
import useFetch from "../lib/useFetch";
import { visibleSections } from "../lib/sections";
import { getPosting, isPreview } from "../services/public";
import { tenure } from "../lib/format";

function renderSection(section, posting) {
  if (section.custom) return <CustomSection section={section.custom} />;
  switch (section.key) {
    case "overview":
      return <Overview posting={posting} />;
    case "work":
      return <Work entries={posting.workEntries} />;
    case "initiatives":
      return <InitiativeCards initiatives={posting.initiatives} postingSlug={posting.slug} />;
    case "photos":
      return <PhotoGallery photos={posting.photos} place={posting.place} />;
    case "videos":
      return <Videos videos={posting.videos} />;
    case "links":
      return <Links links={posting.links} />;
    case "documents":
      return <Documents documents={posting.documents} />;
    case "testimonials":
      return <Testimonials testimonials={posting.testimonials} />;
    case "writings":
      return <Writings writings={posting.writings} />;
    default:
      return null;
  }
}

function Neighbour({ posting, direction }) {
  if (!posting) return <span />;
  const next = direction === "next";
  return (
    <Link
      to={`/postings/${posting.slug}`}
      className={`group flex min-h-11 flex-col rounded-lg border border-line bg-surface p-5 no-underline hover:border-line-strong ${next ? "items-end text-right" : ""}`}
    >
      <span className="inline-flex items-center gap-1 text-sm text-mute">
        {!next && <ArrowLeft size={14} aria-hidden="true" />}
        {next ? "Newer posting" : "Earlier posting"}
        {next && <ArrowRight size={14} aria-hidden="true" />}
      </span>
      <span className="mt-1 font-serif text-xl font-semibold group-hover:text-navy">{posting.place}</span>
      <span className="text-sm text-slate">{posting.designation}</span>
    </Link>
  );
}

export default function PostingPage() {
  const { slug } = useParams();
  const { search } = useLocation();
  const preview = isPreview(search);
  const {
    data: posting,
    loading,
    error,
    reload,
  } = useFetch(() => getPosting(slug, preview), [slug, preview]);

  if (loading) return <PageSkeleton />;
  if (error?.status === 404) return <NotFound />;
  if (error)
    return (
      <div className="mx-auto max-w-page px-4 py-16">
        <ErrorState error={error} onRetry={reload} />
      </div>
    );

  const sections = visibleSections(posting);
  const period = tenure(posting);

  return (
    <>
      {preview && <PreviewBanner status={posting.status} />}
      <Seo
        title={posting.seo?.metaTitle || `${posting.place}: ${posting.designation}`}
        description={posting.seo?.metaDescription || posting.summary}
        image={posting.seo?.ogImage || posting.coverImage}
        path={`/postings/${posting.slug}`}
        noindex={preview}
      />
      <div className="mx-auto max-w-page px-4 sm:px-6">
        <div className="pt-4">
          <Breadcrumb items={[{ label: "Postings", to: "/postings" }, { label: posting.place }]} />
        </div>

        <header
          className={`grid gap-8 pb-10 pt-4 ${posting.coverImage ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center" : "border-b border-line"}`}
        >
          <div className="max-w-read">
            <div className="flex flex-wrap items-center gap-2 text-sm text-mute">
              {period && <span className="tabular-nums">{period}</span>}
              {posting.isCurrent && <CurrentBadge />}
            </div>
            <h1 className="mt-3 text-3xl sm:text-4xl">{posting.place}</h1>
            <p className="mt-2 text-lg font-semibold">{posting.designation}</p>
            {posting.department && <p className="text-slate">{posting.department}</p>}
            {posting.summary && <p className="mt-5 text-lg text-slate">{posting.summary}</p>}
          </div>
          {posting.coverImage && (
            <Img
              image={posting.coverImage}
              alt={posting.coverCredit ? `Cover photo. ${posting.coverCredit}` : ""}
              ratio="4 / 3"
              className="rounded-lg"
              eager
              sizes="(min-width: 1024px) 50vw, 100vw"
              width={1400}
            />
          )}
        </header>

        {posting.highlights?.length > 0 && (
          <dl
            className={`mb-10 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line ${posting.highlights.length >= 4 ? "md:grid-cols-4" : posting.highlights.length === 3 ? "md:grid-cols-3" : ""}`}
          >
            {posting.highlights.map((h, i) => (
              <div key={i} className="bg-surface p-5">
                <dd className="font-serif text-2xl font-semibold tabular-nums text-navy">{h.value}</dd>
                <dt className="mt-1 text-sm text-slate">{h.label}</dt>
              </div>
            ))}
          </dl>
        )}
      </div>

      {/* Untitled custom sections are shown on the page but have no menu label. */}
      <PageNav
        title={posting.place}
        icon={MapPin}
        label="On this page"
        items={sections.filter((s) => s.title).map((s) => ({ id: s.id, label: s.title }))}
      />

      <div className="mx-auto min-h-[calc(100svh-3.75rem)] max-w-page px-4 sm:px-6">
        <div className="space-y-16 py-12">
          {sections.map((section) => (
            <Section key={section.id} id={section.id} title={section.title}>
              {renderSection(section, posting)}
            </Section>
          ))}
        </div>

        {(posting.previous || posting.next) && (
          <nav aria-label="Other postings" className="grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
            <Neighbour posting={posting.previous} direction="previous" />
            <Neighbour posting={posting.next} direction="next" />
          </nav>
        )}
      </div>
    </>
  );
}
