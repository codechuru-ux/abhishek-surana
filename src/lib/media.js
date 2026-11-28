/*
 * Images from the API: { url, publicId, width, height, format, bytes }.
 * Cloudinary addresses get a transformation for format, quality and width;
 * anything else (the static images that ship with the site) is used as it is.
 */
const UPLOAD = "/upload/";

const urlOf = (source) => (typeof source === "string" ? source : source?.url || "");
const isCloudinary = (url) => url.includes("res.cloudinary.com") && url.includes(UPLOAD);

/*
 * Cloudinary accounts with "strict transformations" refuse every derived address
 * (401 "Transformation … is not allowed"), and this site's account is one of them.
 * So the saved address is used exactly as the API returned it, unless the account
 * allows transformations and VITE_CLOUDINARY_TRANSFORMS=true (a public switch, not
 * a secret). Img falls back to the saved address if a derived one fails anyway.
 */
export const TRANSFORMS = import.meta.env.VITE_CLOUDINARY_TRANSFORMS === "true";

/* The image's own address, as saved by the API (no transformation). */
export const originalUrl = (source) => urlOf(source);

export function imageUrl(source, width) {
  const url = urlOf(source);
  if (!url || !isCloudinary(url) || !TRANSFORMS) return url;
  const transform = width ? `f_auto,q_auto,c_limit,w_${width}` : "f_auto,q_auto";
  return url.replace(UPLOAD, `${UPLOAD}${transform}/`);
}

export function imageSrcSet(source, widths = [480, 800, 1200, 1600]) {
  const url = urlOf(source);
  if (!url || !isCloudinary(url) || !TRANSFORMS) return undefined;
  return widths.map((w) => `${imageUrl(source, w)} ${w}w`).join(", ");
}

/* What the server accepts for uploads (it checks the real bytes too). */
export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";
export const IMAGE_TYPES = IMAGE_ACCEPT.split(",");
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

/* A message when a chosen file cannot be uploaded, otherwise "". */
export function checkImage(file) {
  if (!file) return "";
  if (!IMAGE_TYPES.includes(file.type)) return "Choose a JPEG, PNG, WebP, AVIF or GIF image.";
  if (file.size > MAX_IMAGE_BYTES) return "The image is larger than 10 MB. Choose a smaller one.";
  return "";
}
