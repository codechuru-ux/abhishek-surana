import { ImageOff } from "lucide-react";
import Img from "../ui/Img";

/*
 * A posting's landmark photograph. When the data has none yet, a quiet midnight
 * panel with the place's initial stands in, saying plainly that a photograph is
 * still to be added (see src/data/postings.js).
 */
export default function PlaceImage({ posting, className = "", imgClassName = "", sizes, eager, compact }) {
  const landmark = posting.landmark;
  if (landmark?.image)
    return (
      <Img
        image={landmark.image}
        alt={`${landmark.name}, ${posting.place}`}
        ratio="none"
        className={className}
        imgClassName={imgClassName}
        sizes={sizes}
        width={1600}
        eager={eager}
      />
    );

  return (
    <div
      role="img"
      aria-label={`A photograph of ${posting.place} is still to be added`}
      className={`deep-band flex flex-col items-center justify-center overflow-hidden text-center ${className}`}
    >
      <span
        aria-hidden="true"
        className={`font-serif font-bold leading-none text-transparent [-webkit-text-stroke:1px_rgb(182_138_86/0.55)] ${compact ? "text-2xl" : "text-[7rem] sm:text-[9rem]"}`}
      >
        {posting.place.charAt(0)}
      </span>
      {!compact && (
        <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-on-deep/60">
          <ImageOff size={13} aria-hidden="true" /> Photograph to be added
        </span>
      )}
    </div>
  );
}
