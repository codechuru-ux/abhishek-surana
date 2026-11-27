import { Lightbulb } from "lucide-react";
import { useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import Seo from "../components/ui/Seo";
import Img from "../components/ui/Img";
import RichText from "../components/ui/RichText";
import Lightbox from "../components/ui/Lightbox";
import PreviewBanner from "../components/ui/PreviewBanner";
import { ErrorState, PageSkeleton } from "../components/ui/States";
import PageNav from "../components/layout/PageNav";
import Breadcrumb from "../components/posting/Breadcrumb";
import { InitiativeCards } from "../components/posting/Sections";
import NotFound from "./NotFound";
import useFetch from "../lib/useFetch";
import { getInitiative, isPreview } from "../services/public";

const LEGACY_PARTS = [
  ["problem", "The challenge"],
  ["solution", "The approach"],
  ["implementation", "Implementation"],
  ["impact", "Impact"],
];
const STATUS = { ongoing: "Ongoing", completed: "Completed", upcoming: "Upcoming" };

export default function InitiativePage() {
  const { slug, initiativeSlug } = useParams();
  const { search } = useLocation();
  const preview = isPreview(search);
  const [index, setIndex] = useState(-1);
  const { data, loading, error, reload } = useFetch(
    () => getInitiative(slug, initiativeSlug, preview),
    [slug, initiativeSlug, preview]
  );

  if (loading) return <PageSkeleton />;
  if (error?.status === 404) return <NotFound />;
  if (error)
    return (
      <div className="mx-auto max-w-page px-4 py-16">
        <ErrorState error={error} onRetry={reload} />
      </div>
    );

  const { initiative: item, posting, siblings } = data;
  const meta = [STATUS[item.status], item.year, item.location, item.category].filter(Boolean);
  const photos = (item.gallery || []).map((image) => ({ image, alt: item.title }));
  const parts = LEGACY_PARTS.filter(([key]) => item[key]);
  const hasBody = Boolean(
    String(item.content || "")
      .replace(/<[^>]*>/g, "")
      .trim()
  );
  const sections = [
    hasBody && !parts.length && { id: "initiative-details", label: "Overview" },
    ...parts.map(([key, label]) => ({ id: `initiative-${key}`, label })),
    photos.length > 0 && { id: "initiative-photos-section", label: "Photos" },
    siblings.length > 0 && { id: "more-initiatives-section", label: `More from ${posting.place}` },
  ].filter(Boolean);

  return (
    <>
      {preview && <PreviewBanner status={item.published ? "published" : "draft"} />}
      <Seo
        title={item.seo?.metaTitle || item.title}
        description={item.seo?.metaDescription || item.summary}
        image={item.coverImage}
        path={`/postings/${posting.slug}/initiatives/${item.slug}`}
        type="article"
        noindex={preview}
      />
      <article>
        <div className="mx-auto max-w-page px-4 sm:px-6">
          <div className="pt-4">
            <Breadcrumb
              items={[
                { label: "Postings", to: "/postings" },
                { label: posting.place, to: `/postings/${posting.slug}` },
                { label: "Initiatives", to: `/postings/${posting.slug}#initiatives` },
                { label: item.title },
              ]}
            />
          </div>
          <header className="max-w-3xl pb-8 pt-4">
            {meta.length > 0 && <p className="eyebrow">{meta.join(" · ")}</p>}
            <h1 className="mt-2 text-3xl sm:text-4xl">{item.title}</h1>
            {item.summary && <p className="mt-4 text-lg text-slate">{item.summary}</p>}
          </header>
          {item.coverImage && (
            <Img
              image={item.coverImage}
              alt=""
              ratio="16 / 8"
              className="rounded-lg"
              eager
              sizes="100vw"
              width={1600}
            />
          )}

          {item.metrics?.length > 0 && (
            <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-4">
              {item.metrics.map((m, i) => (
                <div key={i} className="bg-surface p-5">
                  <dd className="font-serif text-2xl font-semibold text-navy">{m.value}</dd>
                  <dt className="mt-1 text-sm text-slate">{m.label}</dt>
                </div>
              ))}
            </dl>
          )}
        </div>

        {sections.length > 1 && (
          <PageNav
            title={item.title}
            icon={Lightbulb}
            label="On this page"
            items={sections}
            className="mt-10"
          />
        )}

        <div
          className={`mx-auto max-w-page px-4 sm:px-6 ${sections.length > 1 ? "min-h-[calc(100svh-3.75rem)]" : ""}`}
        >
          <div id="initiative-details" className="mt-10 max-w-read scroll-mt-20 space-y-10">
            <RichText html={item.content} />
            {parts.map(([key, label]) => (
              <section key={key} id={`initiative-${key}`} className="scroll-mt-20">
                <h2 className="text-xl">{label}</h2>
                <p className="mt-3 whitespace-pre-line text-lg">{item[key]}</p>
              </section>
            ))}
          </div>

          {photos.length > 0 && (
            <section
              id="initiative-photos-section"
              className="mt-14 scroll-mt-20"
              aria-labelledby="initiative-photos"
            >
              <h2 id="initiative-photos" className="text-2xl">
                Photos
              </h2>
              <ul className={`mt-6 grid gap-3 ${photos.length === 1 ? "" : "grid-cols-2 lg:grid-cols-3"}`}>
                {photos.map((photo, i) => (
                  <li key={photo.image.public_id}>
                    <button
                      type="button"
                      onClick={() => setIndex(i)}
                      className="block w-full overflow-hidden rounded-md"
                      aria-label={`Open photo ${i + 1}`}
                    >
                      <Img
                        image={photo.image}
                        alt=""
                        ratio={photos.length === 1 ? "16 / 9" : "4 / 3"}
                        width={900}
                        sizes="33vw"
                      />
                    </button>
                  </li>
                ))}
              </ul>
              <Lightbox items={photos} index={index} onClose={() => setIndex(-1)} onIndex={setIndex} />
            </section>
          )}

          {siblings.length > 0 && (
            <section
              id="more-initiatives-section"
              className="mt-16 scroll-mt-20 border-t border-line pt-10"
              aria-labelledby="more-initiatives"
            >
              <h2 id="more-initiatives" className="text-2xl">
                More from {posting.place}
              </h2>
              <div className="mt-6">
                <InitiativeCards initiatives={siblings} postingSlug={posting.slug} />
              </div>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
