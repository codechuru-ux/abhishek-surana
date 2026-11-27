import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, FileText, Download, Quote } from "lucide-react";
import Img from "../ui/Img";
import RichText from "../ui/RichText";
import VideoPlayer from "../ui/VideoPlayer";
import Lightbox from "../ui/Lightbox";
import { imageUrl } from "../../lib/media";
import { formatDate, formatBytes, hasDevanagari } from "../../lib/format";

/* Column count that keeps 1, 2 or 3+ items looking deliberate. */
const cols = (n, three = "lg:grid-cols-3") =>
  n === 1 ? "" : n === 2 ? "sm:grid-cols-2" : `sm:grid-cols-2 ${three}`;

export function Overview({ posting }) {
  return <RichText html={posting.overview} className="max-w-read" />;
}

const KIND_LABELS = {
  role: "Role",
  responsibility: "Responsibilities",
  reflection: "Reflections",
  timeline: "Timeline",
};

export function Work({ entries }) {
  const groups = ["role", "responsibility", "timeline", "reflection"]
    .map((kind) => [kind, entries.filter((e) => (e.kind || "timeline") === kind)])
    .filter(([, list]) => list.length);

  return (
    <div className="space-y-10">
      {groups.map(([kind, list]) => (
        <div key={kind}>
          {groups.length > 1 && <h3 className="eyebrow font-sans">{KIND_LABELS[kind]}</h3>}
          {kind === "timeline" ? (
            <ol className="mt-4 border-l border-line">
              {list.map((entry, i) => (
                <li key={i} className="relative pb-6 pl-6 last:pb-0">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[5px] top-2 size-2.5 rounded-full border-2 border-line-strong bg-paper"
                  />
                  {entry.period && <p className="text-sm text-mute tabular-nums">{entry.period}</p>}
                  <p className="font-semibold">{entry.title}</p>
                  {entry.body && (
                    <p className="mt-1 max-w-read whitespace-pre-line text-slate">{entry.body}</p>
                  )}
                </li>
              ))}
            </ol>
          ) : kind === "reflection" ? (
            <div className="mt-4 space-y-6">
              {list.map((entry, i) => (
                <blockquote key={i} className="max-w-read border-l-2 border-brass pl-5">
                  <p className="font-serif text-lg font-semibold">{entry.title}</p>
                  {entry.body && (
                    <p className="mt-2 whitespace-pre-line font-serif text-lg italic text-slate">
                      {entry.body}
                    </p>
                  )}
                </blockquote>
              ))}
            </div>
          ) : (
            <dl
              className={`mt-4 grid gap-px overflow-hidden rounded-lg border border-line bg-line ${cols(list.length, "lg:grid-cols-2")}`}
            >
              {list.map((entry, i) => (
                <div key={i} className="bg-surface p-5">
                  <dt className="font-semibold">
                    {entry.title}
                    {entry.period && (
                      <span className="ml-2 text-sm font-normal text-mute">{entry.period}</span>
                    )}
                  </dt>
                  {entry.body && <dd className="mt-1 whitespace-pre-line text-slate">{entry.body}</dd>}
                </div>
              ))}
            </dl>
          )}
        </div>
      ))}
    </div>
  );
}

export function InitiativeCards({ initiatives, postingSlug }) {
  const single = initiatives.length === 1;
  return (
    <ul className={`grid gap-5 ${cols(initiatives.length)}`}>
      {initiatives.map((item) => (
        <li key={item._id}>
          <Link
            to={`/postings/${postingSlug}/initiatives/${item.slug}`}
            className={`group flex h-full overflow-hidden rounded-lg border border-line bg-surface no-underline transition-colors hover:border-line-strong ${single ? "flex-col sm:flex-row" : "flex-col"}`}
          >
            {item.coverImage && (
              <Img
                image={item.coverImage}
                alt=""
                ratio={single ? "16 / 10" : "3 / 2"}
                className={single ? "sm:w-1/2" : ""}
                sizes="(min-width: 1024px) 400px, 100vw"
                width={900}
              />
            )}
            <div className="flex flex-1 flex-col p-5">
              {(item.category || item.year) && (
                <p className="eyebrow">{[item.category, item.year].filter(Boolean).join(" · ")}</p>
              )}
              <h3 className="mt-1 text-xl group-hover:text-navy">{item.title}</h3>
              {item.summary && <p className="mt-2 line-clamp-4 text-slate">{item.summary}</p>}
              <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-navy">
                Read more <ArrowUpRight size={14} aria-hidden="true" />
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* Grid that adapts to 1, 2, 3 or many photos; albums get their own heading. */
export function PhotoGallery({ photos, place }) {
  const [index, setIndex] = useState(-1);
  const albums = [...new Set(photos.map((p) => p.album || ""))];
  const titled = albums.length > 1 || albums[0];

  const grid = (list, offset) => {
    const n = list.length;
    const layout =
      n === 1
        ? ""
        : n === 2
          ? "grid-cols-2"
          : n === 3
            ? "grid-cols-2 [&>*:first-child]:col-span-2"
            : "grid-cols-2 lg:grid-cols-3";
    return (
      <ul className={`grid gap-2 sm:gap-3 ${layout}`}>
        {list.map((photo, i) => (
          <li key={photo._id || i}>
            <button
              type="button"
              onClick={() => setIndex(offset + i)}
              className="group block w-full overflow-hidden rounded-md"
              aria-label={`Open photo${photo.caption ? `: ${photo.caption}` : ` ${offset + i + 1}`}`}
            >
              <Img
                image={photo.image}
                alt={photo.alt || photo.caption || `${place} photo`}
                ratio={n === 1 ? "16 / 9" : n === 3 && i === 0 ? "16 / 8" : "4 / 3"}
                sizes="(min-width: 1024px) 33vw, 50vw"
                width={900}
                imgClassName="transition-transform duration-500 ease-calm group-hover:scale-[1.02]"
              />
            </button>
            {n <= 2 && photo.caption && <p className="mt-2 text-sm text-slate">{photo.caption}</p>}
          </li>
        ))}
      </ul>
    );
  };

  let offset = 0;
  const ordered = albums.flatMap((album) => photos.filter((p) => (p.album || "") === album));

  return (
    <>
      <div className="space-y-8">
        {albums.map((album) => {
          const list = photos.filter((p) => (p.album || "") === album);
          const start = offset;
          offset += list.length;
          return (
            <div key={album || "photos"}>
              {titled && (
                <h3 className="mb-3 font-sans text-sm font-semibold text-slate">{album || "More photos"}</h3>
              )}
              {grid(list, start)}
            </div>
          );
        })}
      </div>
      <Lightbox items={ordered} index={index} onClose={() => setIndex(-1)} onIndex={setIndex} />
    </>
  );
}

export function Videos({ videos }) {
  return (
    <ul className={`grid gap-6 ${videos.length === 1 ? "" : "md:grid-cols-2"}`}>
      {videos.map((video, i) => (
        <li key={i} className={videos.length === 1 ? "max-w-3xl" : ""}>
          <VideoPlayer video={video} />
          <p className="mt-2 font-semibold">{video.title}</p>
          {video.description && <p className="text-sm text-slate">{video.description}</p>}
        </li>
      ))}
    </ul>
  );
}

export function Links({ links }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {links.map((link, i) => (
        <li key={i}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-11 items-start justify-between gap-4 py-4 no-underline"
          >
            <span className="min-w-0">
              <span className="block font-semibold text-ink group-hover:text-navy">{link.title}</span>
              {(link.source || link.date) && (
                <span className="mt-0.5 block text-sm text-mute">
                  {[link.source, formatDate(link.date)].filter(Boolean).join(" · ")}
                </span>
              )}
              {link.description && <span className="mt-1 block text-sm text-slate">{link.description}</span>}
            </span>
            <ArrowUpRight
              size={18}
              aria-hidden="true"
              className="mt-1 shrink-0 text-mute group-hover:text-navy"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Documents({ documents }) {
  return (
    <ul className={`grid gap-3 ${documents.length > 1 ? "md:grid-cols-2" : "max-w-xl"}`}>
      {documents.map((doc, i) => (
        <li key={i}>
          <a
            href={doc.file.secure_url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-11 items-center gap-4 rounded-lg border border-line bg-surface p-4 no-underline hover:border-line-strong"
          >
            <FileText size={22} aria-hidden="true" className="shrink-0 text-brass" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-ink group-hover:text-navy">{doc.title}</span>
              <span className="block text-sm text-mute">
                {["PDF", formatBytes(doc.file.bytes), formatDate(doc.date)].filter(Boolean).join(" · ")}
              </span>
              {doc.description && <span className="mt-1 block text-sm text-slate">{doc.description}</span>}
            </span>
            <Download size={18} aria-hidden="true" className="shrink-0 text-mute" />
            <span className="sr-only">(opens PDF)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Person({ name, role, photo }) {
  return (
    <figcaption className="mt-4 flex items-center gap-3">
      {photo && (
        <img
          src={imageUrl(photo, 120)}
          alt=""
          width={44}
          height={44}
          loading="lazy"
          className="size-11 rounded-full object-cover"
        />
      )}
      <span>
        <span className="block font-semibold not-italic text-ink">{name}</span>
        {role && <span className="block text-sm not-italic text-slate">{role}</span>}
      </span>
    </figcaption>
  );
}

export function Testimonials({ testimonials }) {
  if (testimonials.length === 1) {
    const [t] = testimonials;
    return (
      <figure className="max-w-3xl">
        <Quote size={28} aria-hidden="true" className="text-brass" />
        <blockquote
          className={`mt-3 font-serif text-2xl leading-snug text-ink ${hasDevanagari(t.quote) ? "is-hindi" : ""}`}
        >
          {t.quote}
        </blockquote>
        <Person {...t} />
      </figure>
    );
  }
  return (
    <ul className={`grid gap-5 ${cols(testimonials.length, "lg:grid-cols-2")}`}>
      {testimonials.map((t) => (
        <li key={t._id}>
          <figure className="h-full rounded-lg border border-line bg-surface p-6">
            <blockquote
              className={`font-serif text-lg leading-relaxed text-ink ${hasDevanagari(t.quote) ? "is-hindi" : ""}`}
            >
              “{t.quote}”
            </blockquote>
            <Person {...t} />
          </figure>
        </li>
      ))}
    </ul>
  );
}

export function Writings({ writings }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {writings.map((post) => (
        <li key={post._id}>
          <Link
            to={`/writings/${post.slug}`}
            className="group flex min-h-11 items-baseline justify-between gap-4 py-4 no-underline"
          >
            <span className="min-w-0">
              <span className="eyebrow mr-2">{post.type === "update" ? "Update" : "Article"}</span>
              <span className="font-semibold text-ink group-hover:text-navy">
                {post.title || (post.excerpt || post.content || "").slice(0, 120)}
              </span>
            </span>
            <span className="shrink-0 text-sm text-mute">{formatDate(post.publishedAt)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Cards({ data }) {
  const items = data.items || [];
  return (
    <div>
      {data.intro && <p className="mb-6 max-w-read whitespace-pre-line text-lg text-slate">{data.intro}</p>}
      <ul className={`grid gap-5 ${cols(items.length)}`}>
        {items.map((card, i) => (
          <li key={i} className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface">
            {card.image && (
              <Img
                image={card.image}
                alt=""
                ratio="3 / 2"
                sizes="(min-width: 1024px) 400px, 100vw"
                width={800}
                imgClassName={card.people?.length ? "object-contain p-6" : ""}
                className={card.people?.length ? "bg-surface" : ""}
              />
            )}
            <div className="flex flex-1 flex-col p-5">
              {card.meta && <p className="eyebrow">{card.meta}</p>}
              <h3 className="mt-1 text-lg">{card.title}</h3>
              {card.subtitle && <p className="text-sm font-semibold text-slate">{card.subtitle}</p>}
              {card.body && <p className="mt-2 whitespace-pre-line text-sm text-slate">{card.body}</p>}
              {card.people?.length > 0 && (
                <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-4">
                  {card.people.map((person) => (
                    <li key={person.name} className="flex items-center gap-2 text-sm">
                      {person.image && (
                        <img
                          src={imageUrl(person.image, 80)}
                          alt=""
                          width={28}
                          height={28}
                          loading="lazy"
                          className="size-7 rounded-full object-cover"
                        />
                      )}
                      <span>
                        <span className="font-semibold">{person.name}</span>
                        {person.role && <span className="text-mute"> · {person.role}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CustomSection({ section }) {
  const d = section.data || {};
  switch (section.type) {
    case "richtext":
      return <RichText html={d.body} className="max-w-read" />;
    case "imageText":
      return (
        <div
          className={`grid items-center gap-8 md:grid-cols-2 ${d.imagePosition === "right" ? "md:[&>figure]:order-2" : ""}`}
        >
          <figure>
            <Img
              image={d.image}
              alt={d.caption || ""}
              className="rounded-lg"
              sizes="(min-width: 768px) 50vw, 100vw"
              width={1000}
            />
            {d.caption && <figcaption className="mt-2 text-sm text-slate">{d.caption}</figcaption>}
          </figure>
          <RichText html={d.body} />
        </div>
      );
    case "quote":
      return (
        <figure className="max-w-3xl border-l-2 border-brass pl-6">
          <blockquote
            className={`font-serif text-2xl leading-snug ${hasDevanagari(d.quote) ? "is-hindi" : ""}`}
          >
            {d.quote}
          </blockquote>
          {d.attribution && <figcaption className="mt-3 text-slate">{d.attribution}</figcaption>}
        </figure>
      );
    case "embed":
      return (
        <figure className="max-w-3xl">
          <VideoPlayer video={d.video} title={d.video?.title || section.title} />
          {d.caption && <figcaption className="mt-2 text-sm text-slate">{d.caption}</figcaption>}
        </figure>
      );
    case "cards":
      return <Cards data={d} />;
    default:
      return null;
  }
}
