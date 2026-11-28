import { useSearchParams } from "react-router-dom";
import { Images } from "lucide-react";
import Seo from "../components/ui/Seo";
import PageNav from "../components/layout/PageNav";
import PhotoGrid from "../components/postings/PhotoGrid";
import { ErrorState, Skeleton } from "../components/ui/States";
import usePaged from "../lib/usePaged";
import { useDistricts } from "../lib/shared";
import { getPhotos } from "../services/public";

const ALL = "all";

/*
 * The Gallery: every photo, newest first (GET /photos), or one district's
 * (?district=<slug>). These are the same records as each district's Photos
 * section; there is no separate gallery list.
 */
export default function Gallery() {
  const [params, setParams] = useSearchParams();
  const district = params.get("district") || undefined;
  const { data: districts } = useDistricts();
  const photos = usePaged((page) => getPhotos({ district, page, limit: 30 }), [district]);
  const chosen = (districts || []).find((d) => d.slug === district);

  // Replace, not push: choosing a filter is not a new page in the history.
  const select = (id) =>
    setParams(id === ALL ? {} : { district: id }, { replace: true, preventScrollReset: true });

  const items = [{ id: ALL, label: "All" }, ...(districts || []).map((d) => ({ id: d.slug, label: d.name }))];

  return (
    <>
      <Seo title="Gallery" description="Photographs from every posting." path="/gallery" />
      <div className="mx-auto max-w-page px-4 pb-8 pt-10 sm:px-6 lg:pt-14">
        <p className="eyebrow">Gallery</p>
        <h1 className="mt-2 text-3xl sm:text-4xl">Photographs</h1>
        <p className="mt-3 max-w-2xl text-lg text-slate">
          Moments from every posting, newest first. Choose a district to see only its photographs.
        </p>
      </div>
      <PageNav
        title="Gallery"
        icon={Images}
        label="Filter by district"
        items={items}
        value={district || ALL}
        onSelect={select}
      />

      <div className="mx-auto min-h-[calc(100svh-3.75rem)] max-w-page px-4 pb-12 pt-12 sm:px-6 lg:pb-16">
        <section
          id="gallery-photos"
          aria-label={chosen ? `Photographs from ${chosen.name}` : "All photographs"}
        >
          {photos.loading ? (
            <div
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 2xl:grid-cols-5"
              role="status"
              aria-label="Loading photographs"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <Skeleton key={i} className="aspect-[4/3] rounded-[1.35rem]" />
              ))}
            </div>
          ) : photos.error ? (
            <ErrorState error={photos.error} onRetry={photos.reload} />
          ) : (
            <PhotoGrid
              photos={photos.items}
              linkDistrict
              compact
              emptyText={
                chosen ? `No photographs from ${chosen.name} yet.` : "Photographs will appear here soon."
              }
              onMore={photos.hasMore ? photos.loadMore : undefined}
              loadingMore={photos.more}
            />
          )}
        </section>
      </div>
    </>
  );
}
