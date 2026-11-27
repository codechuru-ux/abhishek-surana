import { Link } from "react-router-dom";
import { Clock, Quote } from "lucide-react";
import Img from "../ui/Img";
import SectionHead from "./SectionHead";
import { useSite } from "../layout/SiteContext";
import { formatDate, hasDevanagari } from "../../lib/format";

const meta = (a) =>
  [formatDate(a.publishedAt), `${a.readingTimeMinutes || 1} min read`].filter(Boolean).join(" · ");

function Feature({ article }) {
  return (
    <Link
      to={`/writings/${article.slug}`}
      className="group relative flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-[1.5rem] bg-deep p-6 text-white no-underline sm:p-8 md:row-span-3"
    >
      {article.featuredImage ? (
        <Img
          image={article.featuredImage}
          alt=""
          ratio="auto"
          width={1200}
          sizes="(min-width: 768px) 60vw, 100vw"
          className="!absolute inset-0"
          imgClassName="transition-transform duration-700 ease-calm group-hover:scale-105"
        />
      ) : (
        <Quote
          aria-hidden="true"
          size={160}
          className="absolute -right-6 -top-6 text-brass/15 transition-transform duration-700 group-hover:rotate-6"
        />
      )}
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-deep/90 via-deep/40 to-transparent"
      />
      <span className="relative">
        <span className="eyebrow !text-brass">Featured</span>
        <span
          className={`mt-3 block font-serif text-2xl font-bold leading-tight sm:text-3xl ${hasDevanagari(article.title) ? "is-hindi" : ""}`}
        >
          {article.title}
        </span>
        {article.excerpt && (
          <span className="mt-3 line-clamp-2 block text-sm text-white/70">{article.excerpt}</span>
        )}
        <span className="mt-4 inline-flex items-center gap-1.5 text-xs text-white/60">
          <Clock size={13} aria-hidden="true" /> {meta(article)}
        </span>
      </span>
    </Link>
  );
}

function Row({ article, index }) {
  return (
    <Link
      to={`/writings/${article.slug}`}
      className="group flex items-center gap-4 rounded-[1.25rem] border border-line bg-surface p-3 pr-5 no-underline"
    >
      {article.featuredImage ? (
        <Img
          image={article.featuredImage}
          alt=""
          ratio="1"
          width={240}
          sizes="96px"
          className="size-20 shrink-0 rounded-xl sm:size-24"
          imgClassName="transition-transform duration-500 group-hover:scale-110"
        />
      ) : (
        <span className="flex size-20 shrink-0 items-center justify-center rounded-xl bg-sunk font-serif text-3xl font-bold text-brass sm:size-24">
          {String(index + 2).padStart(2, "0")}
        </span>
      )}
      <span className="min-w-0">
        <span
          className={`line-clamp-2 font-serif text-lg font-bold leading-snug text-ink ${hasDevanagari(article.title) ? "is-hindi" : ""}`}
        >
          {article.title}
        </span>
        <span className="mt-1.5 block text-xs text-mute">{meta(article)}</span>
      </span>
    </Link>
  );
}

export default function WritingsShowcase() {
  const site = useSite();
  const [first, ...rest] = site?.articles || [];
  if (!first) return null;

  return (
    <section
      aria-labelledby="writings-title"
      className="reveal mx-auto mt-20 max-w-page px-4 sm:px-6 md:mt-28"
    >
      <SectionHead id="writings-title" label="Blogs" title="Thoughts & articles" to="/writings" />
      <div className={`mt-8 grid gap-4 ${rest.length ? "md:grid-cols-[1.4fr_1fr]" : ""}`}>
        <Feature article={first} />
        {rest.map((article, i) => (
          <Row key={article._id} article={article} index={i} />
        ))}
      </div>
    </section>
  );
}
