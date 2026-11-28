import { ImageOff } from "lucide-react";
import Img from "../ui/Img";

/*
 * A posting's hero image (district.heroImage from the API). Without one, a quiet
 * midnight panel with the district's initial stands in (`caption={false}` drops its
 * "No photograph yet" line where the card has its own text over the image).
 */
export default function PlaceImage({
  district,
  className = "",
  imgClassName = "",
  sizes,
  eager,
  compact,
  caption = true,
}) {
  if (district.heroImage)
    return (
      <Img
        image={district.heroImage}
        alt={district.name}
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
      aria-label={`${district.name}: no photograph yet`}
      className={`deep-band flex flex-col items-center justify-center overflow-hidden text-center ${className}`}
    >
      <span
        aria-hidden="true"
        className={`font-serif font-bold leading-none text-transparent [-webkit-text-stroke:1px_rgb(182_138_86/0.55)] ${compact ? "text-2xl" : "text-[7rem] sm:text-[9rem]"}`}
      >
        {district.name.charAt(0)}
      </span>
      {!compact && caption && (
        <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-on-deep/60">
          <ImageOff size={13} aria-hidden="true" /> No photograph yet
        </span>
      )}
    </div>
  );
}
