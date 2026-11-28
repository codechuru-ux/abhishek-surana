import { useState } from "react";
import { ImageOff } from "lucide-react";
import { imageUrl, imageSrcSet, originalUrl } from "../../lib/media";

/*
 * Responsive image with a fixed aspect ratio so the layout never shifts.
 * `ratio` is a CSS aspect-ratio value; omit it to use the image's own size, or
 * pass "none" when the container's classes set the shape. `focus` is an
 * object-position ("50% 70%") for photos whose subject is off-centre.
 *
 * If the address cannot be loaded, it falls back to the image's saved address
 * (when a resized one was used), then to a quiet placeholder: never a broken icon.
 */
export default function Img({
  image,
  alt = "",
  ratio,
  sizes = "100vw",
  width = 1200,
  className = "",
  imgClassName = "",
  eager = false,
  focus,
}) {
  const sized = imageUrl(image, width);
  const original = originalUrl(image);
  // Which address failed last; a new image starts again from the sized one.
  const [failed, setFailed] = useState({ for: null, step: 0 });
  const step = failed.for === original ? failed.step : 0;
  const src = step === 0 ? sized : step === 1 && original !== sized ? original : null;
  const natural = image?.width && image?.height ? `${image.width} / ${image.height}` : "3 / 2";
  if (!sized) return null;

  const onError = () => setFailed({ for: original, step: step === 0 && original !== sized ? 1 : 2 });

  return (
    <div
      className={`overflow-hidden bg-sunk ${className}`}
      style={ratio === "none" ? undefined : { aspectRatio: ratio || natural }}
    >
      {src ? (
        <img
          key={src}
          src={src}
          srcSet={step === 0 ? imageSrcSet(image) : undefined}
          sizes={sizes}
          alt={alt}
          width={image?.width}
          height={image?.height}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={eager ? "high" : undefined}
          onError={onError}
          className={`h-full w-full object-cover ${imgClassName}`}
          style={focus ? { objectPosition: focus } : undefined}
        />
      ) : (
        <span
          role={alt ? "img" : undefined}
          aria-label={alt || undefined}
          className="flex h-full w-full items-center justify-center text-mute"
        >
          <ImageOff size={22} aria-hidden="true" />
        </span>
      )}
    </div>
  );
}
