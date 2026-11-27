import { useState } from "react";
import Img from "../ui/Img";
import Lightbox from "../ui/Lightbox";

const LAYOUTS = {
  1: ["col-span-2"],
  2: ["", ""],
  3: ["row-span-2", "", ""],
  4: ["", "", "", ""],
};

/* 1–4 photos in a calm grid; any photo opens the lightbox. */
export default function PhotoGrid({ images }) {
  const [index, setIndex] = useState(-1);
  const items = images.slice(0, 4);
  if (!items.length) return null;
  const cells = LAYOUTS[items.length];

  return (
    <>
      <div
        className={`grid grid-cols-2 gap-1 overflow-hidden rounded-md border border-line ${items.length === 3 ? "grid-rows-2" : ""}`}
      >
        {items.map((item, i) => (
          <button
            key={item.image.public_id}
            type="button"
            onClick={() => setIndex(i)}
            className={`block ${cells[i]}`}
            aria-label={`Open photo ${i + 1}${item.alt ? `: ${item.alt}` : ""}`}
          >
            <Img
              image={item.image}
              alt={item.alt}
              ratio={items.length === 1 ? "16 / 10" : items.length === 3 && i === 0 ? "auto" : "4 / 3"}
              className={items.length === 3 && i === 0 ? "h-full" : ""}
              sizes="(min-width: 1024px) 600px, 100vw"
              width={900}
            />
          </button>
        ))}
      </div>
      <Lightbox items={items} index={index} onClose={() => setIndex(-1)} onIndex={setIndex} />
    </>
  );
}
