/*
 * The deployed backend (Render). This is the single place its address is set:
 * the browser's API client (src/lib/api.js) and the build's sitemap step
 * (scripts/generate-sitemap.mjs) both read it. Every route is under /api.
 *
 * Only API requests use it. Images are absolute Cloudinary addresses saved by
 * the API and are used exactly as they are.
 *
 * VITE_API_URL_OVERRIDE (optional) points a build at another API, e.g. a local
 * backend (http://localhost:5000/api) or the end-to-end test server. It is not
 * needed in Vercel.
 */
export const BACKEND_URL = "https://abhishek-surana-backend-rg6l.onrender.com";

/* `override` or `${BACKEND_URL}/api`, without a trailing slash (paths start with "/"). */
export const apiBase = (override) => (override || `${BACKEND_URL}/api`).trim().replace(/\/+$/, "");
