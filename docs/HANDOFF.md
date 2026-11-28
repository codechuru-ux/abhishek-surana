# Handoff: Abhishek Surana, IAS (personal website, frontend)

React 19 + Vite + Tailwind 4. All content managed in the admin comes from the backend API (Express,
MongoDB, Cloudinary). The frontend has no copies of that content: no static postings, initiatives, photos
or posts. Static identity (name, short bio, profile photo, awards, About chapters) lives in
`src/lib/siteProfile.js` and `src/data/`.

## 1. Pages

| Address | What it shows | API |
|---|---|---|
| `/` | Hero with the current posting; Live Feed with the two newest updates and the two newest articles (title and description only); latest initiative per district, photos, postings | `/posts?type=update&limit=2`, `/posts?type=article&limit=2`, `/districts`, `/districts/current`, `/initiatives/latest`, `/photos?limit=8` |
| `/about` | Static profile and chapters; the service line lists the postings | `/districts`, `/districts/current` |
| `/postings` | One card per district, current first | `/districts` |
| `/postings/:slug` | District page. The local navbar always has Overview, Initiatives and Photos; Overview is cards built from the posting's fields; empty sections say "Yet to be uploaded" / "Photos coming soon" | `/districts/:slug`, `…/photos`, `…/initiatives` |
| `/postings/:slug/initiatives/:initiativeSlug` | Same page with that initiative open in a popup (the address is the source of truth) | `…/initiatives/:initiativeSlug` |
| `/writings`, `/writings?type=article&search=` | Updates (default) or articles, searched within the type, "Load more". Total Articles / Total Updates cards on the right (above the list on phones). One view counted per card shown | `/posts`, `/posts/stats`, `POST /posts/views` |
| `/writings/:slug` | One post; counts a view after it renders; heart and lightbulb reactions | `/posts/:slug`, `POST /posts/:id/view`, `PUT /posts/:id/reaction` |
| `/gallery`, `/gallery?district=` | All photos or one district's, "Load more" | `/photos` |
| Old links | `/journey*`, `/initiatives*`, `/blogs*` redirect | none |

Two independent themes (`src/lib/theme.js`). Visitors switch light / dark with the button in the main
navbar; the choice is kept on their device (`as_theme`) and applies only to the public pages. The admin
panel has its own theme (My Account), saved on the server through `/admin/settings`; it applies only while
the admin panel is open and never changes a visitor's theme.

## 2. Admin (`/admin`)

| Address | Purpose |
|---|---|
| `/admin` | Sign in. Shows "Your session ended. Please sign in again." after a 401 |
| `/admin/dashboard` | Welcome and five shortcuts. Makes no API calls |
| `/admin/blog?type=update\|article&search=` | My Blog: list with views and reactions; `/admin/blog/new?type=`, `/admin/blog/:id/edit` |
| `/admin/postings?search=` | Districts; `/admin/postings/new`, `/admin/postings/:id/edit` |
| `/admin/photos?district=<id>&search=` | One district's photos; `/admin/photos/new?district=<id>`, `/admin/photos/:id/edit` |
| `/admin/initiatives?district=<id>&search=` | One district's initiatives; same pattern as photos |
| `/admin/account` | Change password (live rules) and the admin panel's theme |

Code: `src/pages/admin/` (pages), `src/components/admin/` (`ContentForm` is the one create/edit form for
all four content types, `kit.jsx` holds the image picker, search box, pagination and district selector).

**Sidebar.** The six sections at the top (scrolling if the screen is short), View Site and Sign Out pinned
to the bottom; on phones the menu fills the screen below the bar with the same layout.

**Forms.** Required fields are marked `*`, optional ones "Optional". A field shows its problem when the admin
leaves it; the submit button stays disabled until the form is valid and says what is missing. While saving,
the form is locked and the button reads "Uploading… / Processing… / Saving…"; success appears only after
the server confirms. On failure everything typed and the chosen image stay. Editing shows the saved image as
"Current image"; a chosen replacement is marked "New image" and is uploaded only then. Cancel returns to
the list (with the unsaved-changes warning).

**Session and security.** The session is an HttpOnly cookie set by the backend. The CSRF token is kept in
memory only (`src/lib/auth.js`) and sent as `X-CSRF-Token` on every change (`src/lib/api.js`). After a
reload it comes back from `GET /admin/me`. Nothing about the admin is stored in the browser: the only
`localStorage` keys are `visitor_id` (anonymous reactions and view counting) and `as_theme` (first-paint
hint only; the server's theme always wins).

**Uploads.** Multipart `FormData`, one file in the field `image`. JPEG, PNG, WebP, AVIF or GIF up to 10 MB,
checked in the browser first. Progress is shown, then "Processing…" while the server stores the image.
Errors show the server's message (`saveMessage` in `src/components/admin/kit.jsx`), e.g. 503 "Image uploads
are not set up correctly on the server" when Cloudinary refuses the server's key.

**Reactions and views.** Heart and lightbulb ("Insightful"; the API value is `thumbsUp`). A click changes the
icon and count at once and animates; the choice is sent in the background, one request at a time (quick
clicks are merged into the latest choice), and the server's counts then replace the local ones. A failure
undoes the change and offers "Try again". The Blogs page sends one `POST /posts/views` for the cards it has
shown (`src/lib/useViewTracking.js`), each id once per page load.

## 3. Environment variables

| Name | Purpose |
|---|---|
| (none) | The API is the Render backend, `https://abhishek-surana-backend-rg6l.onrender.com/api`, set once in `src/config/backend.js` |
| `VITE_API_URL_OVERRIDE` | Optional: point a build at another API, e.g. `http://localhost:5000/api`. Not used in Vercel. (The old `VITE_API_URL` is ignored.) |
| `VITE_SITE_URL` | Public address for absolute share-image and sitemap URLs. Optional on Vercel |
| `VITE_CLOUDINARY_TRANSFORMS` | `true` to request resized Cloudinary images. Leave unset while the Cloudinary account has strict transformations on (it refuses resized addresses) |

Everything prefixed `VITE_` is public; no secret may ever be one. `.env.example` lists them.

## 4. Run locally

```bash
# Backend (its own repository): npm install, configure its .env, npm run dev  -> http://localhost:5000
npm install
VITE_API_URL_OVERRIDE=http://localhost:5000/api npm run dev   # without it, dev uses the Render API
```

### Tests
```bash
npm run lint
npm run build
E2E_BACKEND_DIR=../path/to/backend npm run test:e2e
```
`test:e2e` starts the real backend from `E2E_BACKEND_DIR` through `e2e/backend.mjs` (port 5055, in-memory
MongoDB, Cloudinary stubbed, nothing in the backend changed), builds and serves the frontend (port 5175)
and runs `e2e/flows.spec.mjs`. To use an installed Chrome instead of Playwright's download, set
`E2E_CHROME` to its executable.

Cloudinary is stubbed by default (the backend's `cloudinaryTransport` is replaced; port 5056 lets a test
make uploads fail). `E2E_CLOUDINARY=live` uses the real Cloudinary credentials from the backend's `.env`
(only the three `CLOUDINARY_*` values; folder `personal-site-e2e`; still an in-memory database) and loads
the real images; the last test deletes everything it created.

## 5. Deploy (Vercel)

The frontend calls the Render backend directly (`src/config/backend.js`); no Vercel variable is needed.
`npm run build` also writes `sitemap.xml` from the Render API's `GET /sitemap`.

**Admin sign-in across sites.** `*.vercel.app` and `*.onrender.com` are different sites, so the browser sends
the session cookie to the API only if it is `SameSite=None; Secure`. On Render set `COOKIE_SAMESITE=none`
and `NODE_ENV=production` (the cookie then becomes `__Host-admin_session`, Secure), and keep the Vercel
address in `FRONTEND_URL` (it is there now). Even then, Safari and browsers that block third-party cookies
may refuse it. The fallback that always works: the `/api/*` rewrite in `vercel.json` already forwards to
Render; building with `VITE_API_URL_OVERRIDE=/api` makes the cookie first-party (then `COOKIE_SAMESITE=lax`).

## 6. Not completed or not verified

- **Cloudinary strict transformations.** The account refuses resized image addresses, so the site shows
  the saved addresses at full size. If smaller files matter, allow the transformations in Cloudinary
  (Settings → Security) and set `VITE_CLOUDINARY_TRANSFORMS=true`.
- **Backend documentation is behind its code.** `docs/API.md` in the backend does not list
  `GET /posts/stats`, `GET /posts/latest` or `POST /posts/views`, and still says `sections` lists only
  sections with content (the code always returns all three). The frontend follows the code
  (`src/routes/public.routes.js`, `post.validator.js`, `district.controller.js`).
- **The Vercel proxy** (`/api` rewrite) was not tested on a real deployment.
- **Share previews per page**: the site is client-rendered, so link previews show the default title and
  `/og-default.png`.

## 7. Test results (2026-11-28)

- `npm run lint`: clean. `npm run build`: OK.
- Playwright against the real backend: 17/17 pass with stubbed Cloudinary (production build and, with `E2E_DEV=1`, the development server), and 17/17 with real Cloudinary uploads (`E2E_CLOUDINARY=live`). Covered: empty
  states (Home live feed, Blogs totals); sidebar order and bottom actions (desktop and phone); creating
  postings, photos, initiatives, updates and articles with images, each image checked in the admin list and
  on the public page from its Cloudinary address and decoded, and again after a refresh; editing without an
  image change (same image), with no change ("Nothing to save"), and replacing an image; a failed upload
  (server message, no success, values and file kept, nothing saved) and a busy, single-request submit;
  disabled submit with the missing fields named; a new district with no content (navbar, overview cards,
  empty states); Home showing the two newest updates and articles; batch view counting (one request, server
  totals, no increase on refresh); heart and lightbulb (instant count and colour, animation, no overlapping requests for quick
  clicks, switching, failure and retry, persisted after reload); statistics cards moving in step with the bar
  and stopping before the footer, static on phones; delete confirmations and totals after deleting; password
  change and theme; no horizontal scroll and no broken images at 360, 768 and 1280 px; deleting a posting
  removes its photos and initiatives everywhere; only `visitor_id` and `as_theme` stored; no console errors.
