# Decisions

Decisions made while working autonomously. Each one names the safest sensible option.

1. **Project instructions file.** `/home/pragati/Downloads/CLAUDE.md` describes a different project
   (Churu ZP-PS election portal: MySQL, TypeScript). It does not describe this codebase and was not applied.
   This work follows the redesign brief.
2. **Git.** The frontend repo already had `main` with uncommitted Journey work. The branch was created
   from it and the work-in-progress committed as the first commit so nothing is lost. `.env` was tracked
   in git: it is now untracked on this branch (value unchanged locally) and `.env.example` lists names only.
   The backend folder had no git repo: `git init` with branch `baseline/as-found` (code exactly as found),
   then `redesign/personal-site`. No `main` was created or changed. Nothing was pushed.
3. **Database safety.** `MONGODB_URI` in the backend `.env` is a remote `mongodb+srv` cluster. It is treated
   as production and was never connected to. Tests use `mongodb-memory-server`. The local app and the
   end-to-end tests use a local Docker MongoDB (`127.0.0.1:27018`) with a separate env file.
4. **Cloudinary safety.** Tests mock Cloudinary. End-to-end runs use a fake cloud name, and Playwright
   intercepts browser requests to Cloudinary, so no real upload or delete ever happens.
5. **Docs location.** The two repos are separate. All docs live in the frontend repo `docs/`. The backend
   README points here.
6. **Removing unused code and assets.** The owner allowed removing unnecessary code, files and images.
   Files are removed only after a repository search shows nothing references them.
7. **Placeholder testimonials are not migrated.** `TestimonialsSection.jsx` ("replace with real names …")
   and the About page "student voices" ("illustrative placeholders") are marked as placeholders in the code.
   They are archived in `legacy-content.md` only. They never become testimonials.
8. **Fabricated defaults removed.** The Homepage service created impact stats (250+, 98.4%, 120+) and the
   Profile service created a default biography and education when the database was empty. These are not
   verified facts. Empty settings now stay empty and the public sections hide.
9. **About content.** The hardcoded About page text (biography, IIT Delhi, AIR 10 in 2017, cadre/batch,
   earlier postings) was already published on the live site from the existing code. The migration copies it
   into editable site settings only when those fields are empty. The admin should verify it (see HANDOFF).
10. **Sample postings.** The old `seedPostings.js` created sample postings (`isSample: true`) with
    approximate dates and Wikipedia figures. The migration sets any sample posting that is still published
    back to **draft** and reports it, so approximate facts are never public. The old seed script uploaded to
    real Cloudinary. It is replaced by a local-only dev seed.
11. **Churu posting creation.** If no Churu posting exists, the migration creates one as a **draft** using
    existing facts only (place "Churu", designation from the existing About page). `startDate` became
    optional so no date has to be invented. The admin adds dates and publishes.
12. **One current posting.** Saving a posting as current automatically clears `isCurrent` on the others. The
    API returns which posting was switched off so the admin can add its end date. This is friendlier than
    refusing the save.
13. **Single photo source.** New posting photos are `Gallery` items with a `posting` reference (one archive,
    filterable). Legacy embedded `Posting.photos` are copied to `Gallery` by the migration and are no longer
    rendered. The field is kept.
14. **Legacy static images.** Startup logos, founder photos and Code Churu event photos live in the frontend
    `/public/images`. They cannot be moved to Cloudinary without real uploads. The validators accept
    site-relative `/images/...` paths (no scheme, no host) as legacy media, marked `public_id: "static:..."`.
    They were converted to WebP to cut their size (84 MB of PNGs).
15. **Direct uploads.** All new media goes browser → Cloudinary with a short-lived signature (existing
    postings pipeline, generalised). This gives upload progress, keeps large files off our server and
    lets tests run offline. The old multipart (multer) blog/initiative upload endpoints were removed, since the new admin is the only client and frontend and backend deploy together.
16. **Homepage model.** It is no longer rendered or edited. The model file stays (the migration reads it).
    Its routes, service, controller and validator are removed. The data is untouched.
17. **Rich text editor.** Tiptap (well-known, headless, accessible) in the admin only, lazy-loaded.
    Output is sanitised on the server (sanitize-html) and again on the client (DOMPurify).
18. **Fonts.** Self-hosted with Fontsource (Source Serif 4, Source Sans 3, Noto Serif/Sans Devanagari).
    Devanagari files load only when Devanagari text appears (unicode-range).
19. **Social share cards.** This is a client-rendered SPA, so most crawlers only see the default
    `index.html` tags. Per-page tags are set in the page for browsers and JS crawlers. A static default
    share card (`/og-default.png`, typographic) is used for link previews.
20. **Sitemap.** Generated at build time from the public API (`scripts/generate-sitemap.mjs`). If the API is
    unreachable during build, the static routes alone are written.
21. **Comments and reactions switches.** Global switches live in site settings and per-post switches on the
    post. Both must be on. When comments are turned off, the API refuses new comments, and already approved
    comments stay visible.
22. **Admin auth.** Server-side sessions in an HttpOnly cookie (`admin_session`; `__Host-admin_session`
    in production), replacing the earlier localStorage bearer token so scripts can never read the
    credential. Only a keyed hash of the cookie value is stored (`adminsessions` collection), so logout
    and password changes end sessions at once. Cross-site request forgery is blocked by a per-session
    CSRF token (returned by login and `GET /api/admin/me`, kept in memory, sent as `X-CSRF-Token` on
    every change) plus an Origin check. Endpoints: `POST /api/admin/login`, `GET /api/admin/me`,
    `POST /api/admin/logout`. Sign-in page is `/admin`, dashboard `/admin/dashboard`.
23. **Sample postings stay published locally.** `seed:dev` runs the migration and then re-publishes its own
    sample postings, so the local site has content. Production behaviour (decision 10) is unchanged.
24. **Untitled custom sections** appear on the posting page but not in the sticky section menu.
25. **Social links are text labels.** The current icon set (lucide 1.x) has no brand logos, and plain
    labels suit the design better than adding a second icon set.
26. **Dependency advisories left open (backend).** `npm audit` still reports `tar` (an install-time
    dependency of bcrypt 5), `zod` 3, `qs` (express 4) and `minimatch` (eslint 8). Each needs a major
    upgrade (bcrypt 6, zod 4, express 5, eslint 9) that changes APIs. They were not forced without review.
    The frontend has 0 advisories.

## Migration to the rebuilt API (2026-11-28)

The backend was rebuilt (posts, districts, photos, initiatives, settings). The frontend now follows only
its published contract. Decisions 7, 13–17, 21 and 24 above describe the old API and no longer apply.

27. **No static copies of managed content.** `src/data/postings.js`, the initiative helpers, the old posting
    sections and the place, founder, startup and event images they used were deleted, not hidden. Only the
    static profile (`src/lib/siteProfile.js`), About chapters and awards stay in the code.
28. **One form for four content types.** `ContentForm` takes a field list and an image setting. On edit it
    sends only changed fields, `""` to clear the link and `removeImage: "true"` to remove an image.
29. **District first for photos and initiatives.** The admin API needs a district for these lists, so the
    pages always have one selected (address, else current, else first) and there is no "All" view.
30. **The initiative popup is an address.** `/postings/:slug/initiatives/:initiativeSlug` renders the same
    district page with the popup open; the layout keeps the page mounted when only that suffix changes.
    An unknown initiative falls back to the district page.
31. **Theme is site-wide.** The visitor theme toggle was removed. The admin sets it once for everyone;
    `as_theme` in `localStorage` only avoids a flash before `GET /settings` answers.
32. **Session-ended notice is in memory.** It lives in the session context, never in storage.
33. **End-to-end tests start the backend without changing it.** `e2e/backend.mjs` imports the backend's
    app from `E2E_BACKEND_DIR` with an in-memory database and a stubbed Cloudinary. Tests run against a
    production build because development-only double rendering made fast automated typing flaky.
34. **Removed dependencies.** `@tiptap/*` and `dompurify` (rich text is gone; descriptions are plain text
    shown with their line breaks).

## Uploads, blog interactions, district pages and admin forms (2026-11-28, second round)

35. **Uploads were failing on the server, not in the browser.** The frontend already sent the right request
    (FormData, one `File` in `image`, no hand-set `Content-Type`, cookie and `X-CSRF-Token`). The backend's
    Cloudinary key is refused by Cloudinary with `403 missing permissions (actions=["create"])`, which the
    backend reports as `503 UPLOAD_NOT_CONFIGURED`. Forms now show the server's own message (it names the
    real problem: too large, not an image, storage not set up, timed out); fixed texts are only fallbacks.
36. **Forms wait for valid input.** Each field is checked when the admin leaves it; the submit button stays
    disabled while a required field is empty or a value is invalid, and the line beside it names what is
    missing. A ref guards against a second submit while the first is running. Every form has Cancel.
37. **Reactions are confirmed by the server.** The click animates at once (heart: beat and ring; lightbulb:
    lift, tilt and glow) and the count pulses while waiting, but counts and the selected state change only
    with the server's answer. The second reaction is shown as a lightbulb ("Insightful"); the API value is
    still `thumbsUp`.
38. **Blogs page view counting.** `POST /posts/views` once for the cards loaded and shown. Ids already sent
    are kept in module memory, so re-renders, remounts and switching type never resend them; a refresh
    resends and the server's 6-hour window keeps the count. The shown number is the server's total.
39. **Statistics cards stick with the bar by construction.** Their sticky offset equals their resting
    distance below the bar (bar 4.25rem + 2rem gap = 6.25rem), so they start moving on the same frame as the
    bar without a scroll listener. They live in the listing's grid, so they stop at its end, before the
    footer. On phones they sit above the search and do not stick.
40. **Every district page has all three sections.** The backend now always returns them; the frontend no
    longer hides Initiatives or Photos and shows "Yet to be uploaded" / "Photos coming soon" instead. The
    Overview is cards built only from the posting's own fields.
41. **Home shows one update and one article.** `GET /posts/latest`; the separate "Blogs" showcase
    (`WritingsShowcase`) was removed with its local-navbar entry, now "Live Feed".
42. **The e2e launcher follows the backend's new Cloudinary transport** and can run against real Cloudinary
    (`E2E_CLOUDINARY=live`, folder `personal-site-e2e`, still an in-memory database). A local control port
    (5056) makes stubbed uploads fail, to test that a failed upload never shows success.
43. **Saved Cloudinary addresses are used as they are.** The Cloudinary account has "Strict
    transformations" on: the saved address loads, every derived one (`f_auto,q_auto,w_…`) answers
    401 "Transformation … is not allowed". That is why uploaded images did not show in the admin lists
    and on the public pages after the key could upload. Resizing is now opt-in
    (`VITE_CLOUDINARY_TRANSFORMS=true`, only if the account allows it), and `Img` falls back to the saved
    address, then to a quiet placeholder, never a broken-image icon. The picker's own preview was not the
    cause, but it now makes its `blob:` address when a file is chosen and revokes it on replace, remove and
    unmount (the old `useMemo` leaked one per choice under StrictMode and never revoked on Remove).
44. **Final layout polish.** Home postings are a contained grid (≈10rem columns on small screens; up to six
    15rem stops on wide screens) instead of a strip that ran past the screen edge. The Home Live Feed shows
    two compact cards, title and description only. The Gallery uses an even 4:3 grid (2 / 3 / 4 / 5 columns);
    district pages keep their mosaic.
45. **Live Feed: two of each, from the list endpoint.** `GET /posts/latest` returns one post per type, so the
    Home feed asks `GET /posts?type=update&limit=2` and `…type=article&limit=2` (newest first, deleted posts
    are gone) in parallel. Two labelled groups, cards with title and description only.
46. **One photo grid everywhere.** The Gallery's even 4:3 grid (2 / 3 / 4 / 5 columns, 0.75rem then 1rem
    gaps, 1.35rem corners, `object-fit: cover`) is now `PhotoGrid`'s only layout, used by the Gallery, the
    Home photos section and district pages. The district mosaic and the Home bento layout were removed.
47. **Separate public and admin themes (supersedes 31).** The visitor theme switch is back in the main navbar
    (as before the migration): each visitor's choice, `localStorage("as_theme")`, public pages only. The admin
    panel's theme is the server setting (`PATCH /admin/settings`, read with `GET /settings`), shown only while
    the panel is mounted (`AdminThemeProvider`), which then hands `<html data-theme>` back to the visitor's
    theme. No new storage key was added, so only `visitor_id` and `as_theme` are ever stored.
48. **Reactions are optimistic (supersedes the "confirmed by the server" part of 37).** A click changes the
    icon and count at once. One request runs at a time; clicks made meanwhile are merged and only the
    latest choice is sent next, then the server's counts replace the local ones. A failure reverts to the
    last confirmed state with "Try again". Same `ReactionBar` for updates and articles everywhere.
