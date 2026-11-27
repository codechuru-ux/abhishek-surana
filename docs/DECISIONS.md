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
22. **Admin auth.** Bearer token only. The auth cookie was removed because it allowed cross-site
    request forgery. Tokens are bound to the password, so changing it signs out every other session.
23. **Sample postings stay published locally.** `seed:dev` runs the migration and then re-publishes its own
    sample postings, so the local site has content. Production behaviour (decision 10) is unchanged.
24. **Untitled custom sections** appear on the posting page but not in the sticky section menu.
25. **Social links are text labels.** The current icon set (lucide 1.x) has no brand logos, and plain
    labels suit the design better than adding a second icon set.
26. **Dependency advisories left open (backend).** `npm audit` still reports `tar` (an install-time
    dependency of bcrypt 5), `zod` 3, `qs` (express 4) and `minimatch` (eslint 8). Each needs a major
    upgrade (bcrypt 6, zod 4, express 5, eslint 9) that changes APIs. They were not forced without review.
    The frontend has 0 advisories.
