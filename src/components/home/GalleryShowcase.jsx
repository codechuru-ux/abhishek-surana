import { useState } from "react";
import { Expand } from "lucide-react";
import Img from "../ui/Img";
import Lightbox from "../ui/Lightbox";
import SectionHead from "./SectionHead";
import { photoItems, PhotoTitle } from "../postings/PhotoGrid";

/* Bento layout: the first photo is large, the rest fill in around it. */
const span = (i) => (i === 0 ? "col-span-2 row-span-2" : "");

/* The newest photographs (GET /photos?limit=8, fetched by Home): the same pictures as the Gallery. */
export default function GalleryShowcase({ photos = [], id = "gallery-title", sectionId }) {
  const [index, setIndex] = useState(-1);
  if (!photos.length) return null;
  const ITEMS = photoItems(photos, { linkDistrict: true });

  return (
    <section
      id={sectionId}
      aria-labelledby={id}
      className="reveal mx-auto mt-24 max-w-page scroll-mt-24 px-4 sm:px-6 md:mt-32"
    >
      <SectionHead id={id} label="Gallery" title="Moments from the field" to="/gallery" />
      <ul className="mt-8 grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[12rem] md:grid-cols-4">
        {ITEMS.map((item, i) => (
          <li key={photos[i].id} className={`reveal-wipe ${span(i)}`}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="photo-card group relative block size-full overflow-hidden rounded-[1.25rem] text-left"
              aria-label={`Open photograph: ${item.title}`}
            >
              <Img
                image={item.image}
                alt={item.alt}
                ratio="none"
                width={900}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="!absolute inset-0"
                imgClassName="transition-transform duration-700 ease-calm group-hover:scale-110"
              />
              <PhotoTitle>{item.title}</PhotoTitle>
              <span className="photo-expand absolute right-3 top-3 flex size-9 scale-90 items-center justify-center rounded-full bg-surface/95 text-ink opacity-0 transition-all duration-300">
                <Expand size={15} aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox items={ITEMS} index={index} onClose={() => setIndex(-1)} onIndex={setIndex} />
    </section>
  );
}
