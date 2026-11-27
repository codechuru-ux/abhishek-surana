import { imageUrl, imageSrcSet } from "../../lib/media";

/*
 * Responsive image with a fixed aspect ratio so the layout never shifts.
 * `ratio` is a CSS aspect-ratio value; omit it to use the image's own size, or
 * pass "none" when the container's classes set the shape.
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
}) {
  const src = imageUrl(image, width);
  if (!src) return null;
  const natural = image?.width && image?.height ? `${image.width} / ${image.height}` : "3 / 2";

  return (
    <div
      className={`overflow-hidden bg-sunk ${className}`}
      style={ratio === "none" ? undefined : { aspectRatio: ratio || natural }}
    >
      <img
        src={src}
        srcSet={imageSrcSet(image)}
        sizes={sizes}
        alt={alt}
        width={image?.width}
        height={image?.height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={eager ? "high" : undefined}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
