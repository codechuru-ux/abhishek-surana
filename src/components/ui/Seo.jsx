import { useSite } from "../layout/SiteContext";
import { imageUrl } from "../../lib/media";

const configured = import.meta.env.VITE_SITE_URL || "";

/* An invalid setting (for example a pasted placeholder) falls back to the address being visited. */
export const SITE_URL = (
  /^https?:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(configured)
    ? configured
    : typeof window !== "undefined"
      ? window.location.origin
      : ""
).replace(/\/$/, "");

const absolute = (url) => (!url ? "" : /^https?:\/\//.test(url) ? url : `${SITE_URL}${url}`);

/* Per-page title, description, canonical, Open Graph and JSON-LD (React 19 hoists these into <head>). */
export default function Seo({ title, description, image, path, type = "website", jsonLd, noindex = false }) {
  const site = useSite();
  const name = site?.settings?.displayName || "Abhishek Surana, IAS";
  const fullTitle = title ? `${title} · ${name}` : name;
  const desc = (description || site?.settings?.shortBio || `Personal website of ${name}.`).slice(0, 300);
  const img = absolute(
    imageUrl(image, 1200) || imageUrl(site?.settings?.defaultSeoImage, 1200) || "/og-default.png"
  );
  const url = `${SITE_URL}${path ?? (typeof window !== "undefined" ? window.location.pathname : "")}`;

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      <meta property="og:site_name" content={name} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta name="twitter:card" content="summary_large_image" />
      {noindex && <meta name="robots" content="noindex" />}
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </>
  );
}
