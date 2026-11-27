import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, PenLine } from "lucide-react";
import Seo, { SITE_URL } from "../components/ui/Seo";
import Button from "../components/ui/Button";
import { EmptyState, ErrorState, Skeleton } from "../components/ui/States";
import FeedItem from "../components/feed/FeedItem";
import { FILTERS } from "../components/feed/FeedFilters";
import Hero from "../components/home/Hero";
import Marquee from "../components/home/Marquee";
import SectionHead from "../components/home/SectionHead";
import WritingsShowcase from "../components/home/WritingsShowcase";
import GalleryShowcase from "../components/home/GalleryShowcase";
import AboutPreview from "../components/home/AboutPreview";
import JourneyPreview from "../components/home/JourneyPreview";
import InitiativesPreview from "../components/home/InitiativesPreview";
import ConnectSection from "../components/home/ConnectSection";
import PlaceImage from "../components/postings/PlaceImage";
import Reveal from "../components/ui/Reveal";
import { POSTINGS } from "../data/postings";
import { useSite } from "../components/layout/SiteContext";
import useFeed from "../lib/useFeed";
import { facePhoto } from "../lib/profile";
import { imageUrl } from "../lib/media";

/* X-style tabs that filter the timeline. */
function Tabs({ value, onChange }) {
  return (
    <div
      role="group"
      aria-label="Filter the feed"
      className="sticky top-0 z-10 grid grid-cols-3 border-b border-line bg-surface/90 backdrop-blur-lg"
    >
      {FILTERS.map(([key, text]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={`relative min-h-13 text-sm font-bold transition-colors hover:bg-sunk ${value === key ? "text-ink" : "text-mute"}`}
        >
          {text}
          {value === key && (
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 mx-auto h-1 w-12 animate-rise rounded-full bg-navy"
            />
          )}
        </button>
      ))}
    </div>
  );
}

function Feed() {
  const [type, setType] = useState("all");
  const { pinned, items, cursor, loading, error, more, loadMore } = useFeed(type);
  const posts = pinned ? [pinned, ...items] : items;

  return (
    <section aria-label="Posts">
      <Tabs value={type} onChange={setType} />

      {loading ? (
        <div className="space-y-6 p-5" role="status" aria-label="Loading posts">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="size-11 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-16" />
              </div>
            </div>
          ))}
        </div>
      ) : error && !posts.length ? (
        <div className="p-5">
          <ErrorState error={error} />
        </div>
      ) : posts.length ? (
        <>
          {posts.map((post) => (
            <FeedItem key={post._id} post={post} />
          ))}
          {cursor && (
            <div className="p-5 text-center">
              <Button variant="secondary" onClick={loadMore} disabled={more}>
                {more ? "Loading…" : "Load more"}
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="p-5">
          <EmptyState title="Nothing here yet">New posts will appear here.</EmptyState>
        </div>
      )}
    </section>
  );
}

const CURRENT = POSTINGS.find((p) => p.current);

/* The current posting, from the shared posting data. */
function CurrentPosting() {
  if (!CURRENT) return null;
  return (
    <Link
      to={`/postings/${CURRENT.slug}`}
      className="district-card group block overflow-hidden rounded-[1.75rem] border border-line p-2.5 no-underline transition-transform duration-500 ease-calm hover:-translate-y-1"
    >
      <span className="relative block">
        <PlaceImage
          posting={CURRENT}
          sizes="20rem"
          className="aspect-[16/10] w-full rounded-[1.35rem]"
          imgClassName="transition-transform duration-[1200ms] ease-calm group-hover:scale-[1.05]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-brass px-2.5 py-1 text-[0.625rem] font-bold uppercase tracking-[0.14em] text-deep">
          Current posting
        </span>
      </span>
      <span className="block px-3 pb-3 pt-4">
        <span className="block font-serif text-2xl font-bold text-ink">{CURRENT.place}</span>
        <span className="mt-1 block text-sm text-slate">{CURRENT.designation}</span>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-ink">
          Explore the posting
          <ArrowRight
            size={15}
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-1"
          />
        </span>
      </span>
    </Link>
  );
}

function BlogsCard() {
  return (
    <Link
      to="/writings"
      className="deep-band group flex items-center gap-4 overflow-hidden rounded-[1.75rem] p-5 no-underline transition-transform duration-500 ease-calm hover:-translate-y-1"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brass text-deep">
        <PenLine size={20} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-lg font-bold text-on-deep">Read the blogs</span>
        <span className="block text-sm text-on-deep/60">Every update and article</span>
      </span>
      <ArrowUpRight
        size={18}
        aria-hidden="true"
        className="shrink-0 text-brass transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </Link>
  );
}

export default function Home() {
  const site = useSite();
  const s = site?.settings;

  return (
    <div>
      <Seo
        path="/"
        jsonLd={
          s && {
            "@context": "https://schema.org",
            "@type": "Person",
            name: s.officerName,
            jobTitle: s.designation || undefined,
            image: new URL(imageUrl(facePhoto(s), 800), SITE_URL || window.location.origin).href,
            url: SITE_URL || undefined,
            sameAs: Object.values(s.socialLinks || {}).filter(Boolean),
          }
        }
      />
      <Hero />
      <Marquee />

      <AboutPreview />
      <JourneyPreview />
      <InitiativesPreview />

      <section aria-labelledby="latest-title" className="mx-auto mt-24 max-w-page px-4 sm:px-6 md:mt-32">
        <SectionHead
          id="latest-title"
          label="Live feed"
          title="Latest updates"
          to="/writings"
          cta="All blogs"
        />
        <p className="mt-4 max-w-2xl text-lg text-slate">
          Short updates and longer articles, newest first. Filter by kind, or open any post to read it in
          full.
        </p>
        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Reveal className="min-w-0 overflow-clip rounded-[1.75rem] border border-line bg-surface shadow-card">
            <Feed />
          </Reveal>
          <aside aria-label="Current posting and blogs" className="space-y-5 lg:sticky lg:top-6">
            <CurrentPosting />
            <BlogsCard />
          </aside>
        </div>
      </section>

      <WritingsShowcase />
      <GalleryShowcase />
      <ConnectSection />
    </div>
  );
}
