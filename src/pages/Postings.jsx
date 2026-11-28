import { Landmark } from "lucide-react";
import Seo from "../components/ui/Seo";
import PageNav from "../components/layout/PageNav";
import DistrictCard from "../components/postings/DistrictCard";
import { EmptyState, ErrorState, Skeleton } from "../components/ui/States";
import { useDistricts } from "../lib/shared";

/* Every posting, current first (GET /districts), one large card each. */
export default function Postings() {
  const { data: districts, loading, error, reload } = useDistricts();
  const list = districts || [];

  return (
    <>
      <Seo title="Postings" description="Career overview: every posting." path="/postings" />
      <header className="mx-auto max-w-page px-4 pb-8 pt-10 sm:px-6 lg:pt-14">
        <div className="max-w-read">
          <p className="eyebrow">Career</p>
          <h1 className="mt-2 text-3xl sm:text-4xl">Postings</h1>
          <p className="mt-3 text-lg text-slate">
            Each posting has its own page with the work, initiatives and photographs from that time.
          </p>
        </div>
      </header>
      <PageNav
        title="Postings"
        icon={Landmark}
        label="Postings on this page"
        items={list.map((d) => ({ id: `posting-${d.slug}`, label: d.name }))}
      />

      <div className="mx-auto min-h-[calc(100svh-3.75rem)] max-w-page px-4 pb-12 pt-10 sm:px-6 lg:pb-16">
        {loading ? (
          <div className="space-y-6" role="status" aria-label="Loading postings">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-72 rounded-[2rem]" />
            ))}
          </div>
        ) : error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !list.length ? (
          <EmptyState title="Postings will appear here soon." />
        ) : (
          <ol className="space-y-6 sm:space-y-8">
            {list.map((district, i) => (
              <li key={district.id} id={`posting-${district.slug}`} className="scroll-mt-24">
                <DistrictCard district={district} index={i} />
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  );
}
