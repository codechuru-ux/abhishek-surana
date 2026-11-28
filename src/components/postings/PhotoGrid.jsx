import { useState } from "react";
import { Expand, FileClock } from "lucide-react";
import Img from "../ui/Img";
import Lightbox from "../ui/Lightbox";
import Button from "../ui/Button";

/* A short note where there is nothing to show yet, with an optional heading and icon. */
export function Pending({ children, title, icon: Icon = FileClock }) {
  return (
    <div className="flex items-start gap-4 rounded-[1.5rem] border border-dashed border-line-strong bg-surface/60 p-6 sm:p-8">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sunk text-mute">
        <Icon size={19} aria-hidden="true" />
      </span>
      <div>
        {title && <p className="font-serif text-lg font-bold text-ink">{title}</p>}
        <p className={`text-slate ${title ? "mt-1" : ""}`}>{children}</p>
      </div>
    </div>
  );
}

/*
 * Photos from the API as viewer items: the title (shown on the card), the
 * description (shown in the viewer under the title) and the district, which
 * the Gallery links to its page.
 */
export const photoItems = (photos, { linkDistrict = false } = {}) =>
  photos.map((p) => ({
    image: p.image,
    title: p.title,
    description: p.description || "",
    alt: p.title,
    place: p.district?.name,
    placeHref: linkDistrict && p.district?.slug ? `/postings/${p.district.slug}` : undefined,
  }));

/*
 * The title over a photograph: shown on hover (and keyboard focus) where a mouse
 * is used, and always, as a quiet label, on touch screens that cannot hover.
 */
export function PhotoTitle({ children }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="photo-shade absolute inset-0 bg-linear-to-t from-deep/85 via-deep/15 to-transparent transition-opacity duration-500"
      />
      <span className="photo-title absolute inset-x-0 bottom-0 flex items-end p-3.5 transition-all duration-500 sm:p-4">
        <span className="line-clamp-2 font-serif text-[0.8125rem] font-bold leading-snug text-on-deep sm:text-base">
          {children}
        </span>
      </span>
    </>
  );
}

/*
 * Photos in a responsive grid that opens the shared Lightbox with the image, its
 * title and its description. Used by a district's Photos section and the Gallery
 * (the same records from the API). `onMore` adds a "Show more" button.
 */
export default function PhotoGrid({
  photos,
  linkDistrict = false,
  emptyText,
  emptyTitle,
  emptyIcon,
  onMore,
  loadingMore,
}) {
  const [index, setIndex] = useState(-1);
  if (!photos.length)
    return (
      <Pending title={emptyTitle} icon={emptyIcon}>
        {emptyText || "No photographs yet."}
      </Pending>
    );

  const items = photoItems(photos, { linkDistrict });

  return (
    <>
      {/* Every photograph the same 4:3 card, 2 / 3 / 4 / 5 per row: the Gallery, Home and district pages. */}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 2xl:grid-cols-5">
        {items.map((item, i) => (
          <li key={photos[i].id} className="min-w-0">
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Open photograph: ${item.title}`}
              className="photo-card group relative block w-full overflow-hidden rounded-[1.35rem] text-left ring-1 ring-line"
            >
              <Img
                image={item.image}
                alt={item.alt}
                ratio="4 / 3"
                width={640}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                imgClassName="transition-transform duration-[1200ms] ease-calm group-hover:scale-[1.05]"
              />
              <PhotoTitle>{item.title}</PhotoTitle>
              <span className="photo-expand absolute right-3 top-3 flex size-9 scale-90 items-center justify-center rounded-full bg-surface/95 text-ink opacity-0 shadow-sm transition-all duration-300">
                <Expand size={15} aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {onMore && (
        <div className="mt-8 text-center">
          <Button variant="secondary" onClick={onMore} disabled={loadingMore}>
            {loadingMore ? "Loading…" : "Show more"}
          </Button>
        </div>
      )}
      <Lightbox items={items} index={index} onClose={() => setIndex(-1)} onIndex={setIndex} />
    </>
  );
}
