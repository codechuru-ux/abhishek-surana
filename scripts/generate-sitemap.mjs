/*
 * Runs after `vite build`. Makes the share image an absolute address
 * (WhatsApp and similar crawlers do not run JavaScript), writes dist/sitemap.xml from the public API and
 * adds the sitemap address to robots.txt. If no site address is known the
 * step is skipped; if the API cannot be reached, only the main pages are listed.
 */
import fs from "node:fs/promises";

// Vercel provides the production domain itself, so VITE_SITE_URL is only needed to override it.
const isAddress = (value) => /^https?:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(value || "");
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = ([process.env.VITE_SITE_URL, vercel && `https://${vercel}`].find(isAddress) || "").replace(
  /\/$/,
  ""
);
const api = (process.env.VITE_API_URL || "").replace(/\/$/, "");

if (!site) {
  console.log("sitemap: no site address known, skipped.");
  process.exit(0);
}

const html = await fs.readFile("dist/index.html", "utf8");
await fs.writeFile(
  "dist/index.html",
  html.replaceAll('content="/og-default.png"', `content="${site}/og-default.png"`)
);

const urls = ["/", "/about", "/postings", "/writings", "/gallery"].map((path) => ({ path }));

try {
  const res = await fetch(`${api}/sitemap`, { signal: AbortSignal.timeout(10000) });
  const { data } = await res.json();
  data.postings.forEach((p) => urls.push({ path: `/postings/${p.slug}`, lastmod: p.updatedAt }));
  data.initiatives.forEach((i) =>
    urls.push({ path: `/postings/${i.postingSlug}/initiatives/${i.slug}`, lastmod: i.updatedAt })
  );
  data.writings.forEach((w) => urls.push({ path: `/writings/${w.slug}`, lastmod: w.updatedAt }));
} catch (error) {
  console.warn(`sitemap: API not reachable (${error.message}); listing main pages only.`);
}

const escape = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${escape(site + u.path)}</loc>${u.lastmod ? `<lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`;

await fs.writeFile("dist/sitemap.xml", xml);
await fs.appendFile("dist/robots.txt", `\nSitemap: ${site}/sitemap.xml\n`);
console.log(`sitemap: ${urls.length} addresses written.`);
