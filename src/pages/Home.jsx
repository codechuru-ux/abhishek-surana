import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, House, PenLine } from "lucide-react";
import PageNav from "../components/layout/PageNav";
import Seo, { SITE_URL } from "../components/ui/Seo";
import { ErrorState, Skeleton } from "../components/ui/States";
import Hero from "../components/home/Hero";
import Marquee from "../components/home/Marquee";
import SectionHead from "../components/home/SectionHead";
import GalleryShowcase from "../components/home/GalleryShowcase";
import AboutPreview from "../components/home/AboutPreview";
import JourneyPreview from "../components/home/JourneyPreview";
import InitiativesPreview from "../components/home/InitiativesPreview";
import ConnectSection from "../components/home/ConnectSection";
import PlaceImage from "../components/postings/PlaceImage";
import Reveal from "../components/ui/Reveal";
import useFetch from "../lib/useFetch";
import { useCurrentDistrict } from "../lib/shared";
import { PHOTO, PROFILE } from "../lib/siteProfile";
import { hasDevanagari } from "../lib/format";
import { getLatestInitiatives, getLatestPosts, getPhotos } from "../services/public";

/* One slot of the live feed: the newest post of a type, or a calm empty state. */
/* One slot of the live feed: the newest post of a type as a small preview (title and
   the start of its description), or a calm empty state. */
function Slot({ label, post, empty }) {
  const head = (
    <span className="flex items-center gap-2 text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-mute">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-brass" />
      {label}
    </span>
  );
  if (!post)
    return (
      <div className="rounded-[1.25rem] border border-dashed border-line-strong p-5">
        {head}
        <p className="mt-3 text-sm text-slate">{empty}</p>
      </div>
    );
  return (
    <Link
      to={`/writings/${post.slug}`}
      aria-label={post.title}
      className="group flex min-w-0 flex-col rounded-[1.25rem] border border-line bg-surface p-5 no-underline shadow-card transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-line-strong"
    >
      {head}
      <span
        className={`mt-3 line-clamp-2 break-words font-serif text-lg font-bold leading-snug text-ink group-hover:text-navy ${hasDevanagari(post.title) ? "is-hindi" : ""}`}
      >
        {post.title}
      </span>
      <span className="mt-2 line-clamp-3 break-words text-[0.9375rem] leading-relaxed text-slate">
        {post.description}
      </span>
    </Link>
  );
}

/* Exactly the newest update and the newest article (GET /posts/latest), each on its own. */
function LiveFeed() {
  const latest = useFetch(getLatestPosts, []);
  if (latest.loading)
    return (
      <div className="grid gap-4 sm:grid-cols-2" role="status" aria-label="Loading the latest posts">
        <Skeleton className="h-36 rounded-[1.25rem]" />
        <Skeleton className="h-36 rounded-[1.25rem]" />
      </div>
    );
  if (latest.error) return <ErrorState error={latest.error} onRetry={latest.reload} />;
  return (
    <section aria-label="Latest posts" className="grid gap-4 sm:grid-cols-2">
      <Slot label="Latest update" post={latest.data?.update} empty="No updates yet." />
      <Slot label="Latest article" post={latest.data?.article} empty="No articles yet." />
    </section>
  );
}

/* The current posting (GET /districts/current); nothing when none is current. */
function CurrentPosting() {
  const { data: CURRENT } = useCurrentDistrict();
  if (!CURRENT) return null;
  return (
    <Link
      to={`/postings/${CURRENT.slug}`}
      className="district-card group block overflow-hidden rounded-[1.75rem] border border-line p-2.5 no-underline transition-transform duration-500 ease-calm hover:-translate-y-1"
    >
      <span className="relative block">
        <PlaceImage
          district={CURRENT}
          sizes="20rem"
          className="aspect-[16/10] w-full rounded-[1.35rem] lg:aspect-[2/1]"
          imgClassName="transition-transform duration-[1200ms] ease-calm group-hover:scale-[1.05]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-brass px-2.5 py-1 text-[0.625rem] font-bold uppercase tracking-[0.14em] text-deep">
          Current posting
        </span>
      </span>
      <span className="block px-3 pb-3 pt-4">
        <span className="block font-serif text-2xl font-bold text-ink">{CURRENT.name}</span>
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
  const s = PROFILE;
  const { data: current } = useCurrentDistrict();
  // One newest initiative per district, and the newest photographs.
  const { data: latest } = useFetch(getLatestInitiatives, []);
  const { data: photos } = useFetch(() => getPhotos({ limit: 8 }), []);
  const initiatives = latest || [];
  const gallery = photos?.items || [];

  /* Home's sections, as the page bar lists them; only those that have content. */
  const sections = [
    { id: "home-intro", label: "Home" },
    { id: "home-about", label: "About" },
    { id: "home-postings", label: "Postings" },
    initiatives.length > 0 && { id: "home-initiatives", label: "Initiatives" },
    { id: "home-live-feed", label: "Live Feed" },
    gallery.length > 0 && { id: "home-gallery", label: "Gallery" },
    { id: "home-connect", label: "Connect" },
  ].filter(Boolean);

  return (
    <div>
      <Seo
        path="/"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: s.officerName,
          jobTitle: current?.designation || undefined,
          image: new URL(PHOTO, SITE_URL || window.location.origin).href,
          url: SITE_URL || undefined,
          sameAs: Object.values(s.socialLinks || {}).filter(Boolean),
        }}
      />
      <Hero />
      {/* Home's own bar, right after the hero: it takes over the top of the screen as
          the page scrolls on, and stops before the footer, as on every page. */}
      <PageNav title="Home" icon={House} label="On this page" items={sections} />
      <Marquee />

      <AboutPreview />
      <JourneyPreview />
      <InitiativesPreview initiatives={initiatives} />

      <section
        id="home-live-feed"
        aria-labelledby="latest-title"
        className="mx-auto mt-24 max-w-page px-4 sm:px-6 md:mt-32"
      >
        <SectionHead
          id="latest-title"
          label="Live feed"
          title="Latest update and article"
          to="/writings"
          cta="All blogs"
        />
        <p className="mt-4 max-w-2xl text-lg text-slate">
          The newest update and the newest article. Open either to read it in full.
        </p>
        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Reveal className="min-w-0">
            <LiveFeed />
          </Reveal>
          <aside aria-label="Current posting and blogs" className="space-y-5 lg:sticky lg:top-24">
            <CurrentPosting />
            <BlogsCard />
          </aside>
        </div>
      </section>

      <GalleryShowcase photos={gallery} sectionId="home-gallery" />
      <ConnectSection />
    </div>
  );
}
