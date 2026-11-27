import { Landmark } from "lucide-react";
import Seo from "../components/ui/Seo";
import PageNav from "../components/layout/PageNav";
import DistrictCard from "../components/postings/DistrictCard";
import { POSTINGS } from "../data/postings";

/* Also used by the admin preview of a posting (PostingPage). */
export function CurrentBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-sm bg-brass-soft px-2 py-0.5 text-xs font-semibold text-brass-ink">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-brass" />
      Current
    </span>
  );
}

/* Every posting, newest first, one large card each. Data: src/data/postings.js. */
export default function Postings() {
  return (
    <>
      <Seo title="Postings" description="Career overview: every posting, newest first." path="/postings" />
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
        items={POSTINGS.map((p) => ({ id: `posting-${p.slug}`, label: p.place }))}
      />

      <div className="mx-auto min-h-[calc(100svh-3.75rem)] max-w-page px-4 pb-12 pt-10 sm:px-6 lg:pb-16">
        <ol className="space-y-6 sm:space-y-8">
          {POSTINGS.map((posting, i) => (
            <li key={posting.slug} id={`posting-${posting.slug}`} className="scroll-mt-24">
              <DistrictCard posting={posting} index={i} />
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
