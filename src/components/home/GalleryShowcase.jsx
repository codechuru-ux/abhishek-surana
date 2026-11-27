import { useState } from "react";
import { Expand } from "lucide-react";
import Img from "../ui/Img";
import Lightbox from "../ui/Lightbox";
import SectionHead from "./SectionHead";
import useFetch from "../../lib/useFetch";
import { getGallery } from "../../services/public";

/* Bento layout: the first and fourth photos are larger. */
const SPANS = ["col-span-2 row-span-2", "", "", "row-span-2", "", "col-span-2 md:col-span-1", "", ""];

export default function GalleryShowcase() {
  const { data } = useFetch(() => getGallery(), []);
  const [index, setIndex] = useState(-1);
  const items = (data?.data || []).slice(0, 8);
  if (!items.length) return null;

  return (
    <section
      aria-labelledby="gallery-title"
      className="reveal mx-auto mt-20 max-w-page px-4 sm:px-6 md:mt-28"
    >
      <SectionHead id="gallery-title" label="Gallery" title="Moments from the field" to="/gallery" />
      <ul className="mt-8 grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[12rem] md:grid-cols-4">
        {items.map((item, i) => (
          <li key={item._id} className={`reveal-wipe ${SPANS[i]}`}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block size-full overflow-hidden rounded-[1.25rem] text-left"
              aria-label={`Open photo: ${item.caption || item.alt || i + 1}`}
            >
              <Img
                image={item.image}
                alt={item.alt || item.caption}
                ratio="auto"
                width={900}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="!absolute inset-0"
                imgClassName="transition-transform duration-700 ease-calm group-hover:scale-110"
              />
              <span className="absolute inset-0 bg-linear-to-t from-deep/70 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              {item.caption && (
                <span className="absolute inset-x-0 bottom-0 translate-y-2 p-4 text-sm font-semibold text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  {item.caption}
                </span>
              )}
              <span className="absolute right-3 top-3 flex size-9 scale-75 items-center justify-center rounded-full bg-white/90 text-deep opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
                <Expand size={15} aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox items={items} index={index} onClose={() => setIndex(-1)} onIndex={setIndex} />
    </section>
  );
}
