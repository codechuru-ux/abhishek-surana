# Redesign plan: Abhishek Surana, IAS (personal website)

Branch: `redesign/personal-site`, in both repositories:

- `Abhishek-Surana-Frontend-main` (React + Vite + Tailwind 4, Vercel). These docs live here.
- `Abhishek-Surana-Backend-main` (Express + Mongoose + Cloudinary). This had no git history. A
  `baseline/as-found` branch holds the untouched code, and the redesign branches from it.

## 1. Audit summary (what exists)

| Area | Found | Notes |
|---|---|---|
| Blog | `Blog` model, public list/slug, admin CRUD (multipart), publish/featured toggles | `publishedAt` was never set; Hindi titles produce empty slugs; content rendered unsanitised |
| Comments | public add/list, admin list/status/delete | **New comments were saved as `approved`**, not pending |
| Reactions | like / love / insightful / support, one per visitor per post | Logic kept |
| Postings | `Posting` model in `journey_postings`: metrics, milestones, embedded initiatives, photos, videos (upload/YouTube), signed direct uploads | Good base, extended |
| Initiatives | `Initiative` collection (all Churu) | No posting reference |
| Gallery | `Gallery` collection, categories | No posting reference |
| Homepage | singleton with hero/leadership/impact stats | Service auto-creates **fabricated** stats (250+, 98.4% …), retired |
| Profile | singleton (name, designation, cadre, batch, bio, education, social) | Service auto-creates a default bio; kept as site settings, no auto-fabrication |
| Admin UI | login, dashboard, blogs, initiatives, gallery, postings | No UI for comments, profile, homepage, settings |
| Gift traces | intro splash, tricolour/leaf backgrounds, ThankYouHero, gratitude events, Code Churu logo as site brand, "District Administration Churu" titles, placeholder testimonials | All retired; text archived in `legacy-content.md` |
| Tests | none | Added (backend `node:test` + supertest + mongodb-memory-server; frontend Playwright) |

## 2. Old to new mapping

### Routes (public)

| Old | New |
|---|---|
| `/` (thank-you hero, startups, testimonials, stories, leadership, initiatives, visual story) | `/` personal feed (profile card · feed · postings sidebar) |
| `/about` | `/about` (from site settings) |
| `/journey`, `/journey/:slug` | `/postings`, `/postings/:slug` (redirects) |
| `/initiatives` | `/postings` (redirect) |
| `/initiatives/:slug` | `/postings/:postingSlug/initiatives/:slug` (client looks up the posting, then redirects) |
| `/blogs`, `/blogs/:slug` | `/writings`, `/writings/:slug` (redirects) |
| `/gallery` | `/gallery` (archive, filter by posting) |
| — | `404` page |

### Data

| Old | New |
|---|---|
| `Blog` | + `type` (`update`/`article`, default `article`), `posting`, `media.images[]`, `media.video`, `media.link`, `isPinned`, `allowComments`, `allowReactions`; title/excerpt/category/cover optional for updates |
| `Posting.metrics` | copied to `highlights` |
| `Posting.milestones` | copied to `workEntries` (kind `timeline`) |
| `Posting.story` (plain text) | copied to `overview` (sanitised HTML paragraphs) |
| `Posting.initiatives[]` (embedded) | copied to `Initiative` documents with `posting` reference |
| `Posting.linkedInitiatives` | each linked initiative gets `posting` |
| `Posting.photos[]` | copied to `Gallery` items with `posting` + album |
| `Posting.published` | + `status` (`draft`/`published`), kept in sync |
| `Initiative` (unlinked, all Churu) | `posting` = Churu |
| `Gallery` (unlinked) | `posting` = Churu |
| hardcoded startups / Code Churu programmes | Churu posting custom sections (`cards`) |
| hardcoded About biography/education | site settings (`aboutContent`, `education`) |
| `Profile` | site settings (+ `shortBio`, `aboutContent`, extra social links, footer note, official services link, default SEO image, global comment/reaction switches) |
| — | `Testimonial` collection (posting, name, role, quote, photo, status, order) |
| `Homepage` | no longer rendered; data untouched |

No field or collection is deleted. Every change is additive.

## 3. Backend plan

1. Shared helpers: `utils/sanitize.js` (sanitize-html, YouTube/Vimeo-only iframes), `validators/common.js` (http/https URLs, Cloudinary/legacy media refs, embeds).
2. Generic signed upload `POST /api/admin/uploads/signature` (image/video/raw, fixed folders). Media is uploaded from the browser straight to Cloudinary with progress. The backend only accepts assets from our own cloud.
3. Blog: feed API `GET /api/blogs/feed` (cursor, type, posting), JSON create/update for updates and articles, pin, per-post switches, `publishedAt`, comments pending.
4. Postings: new fields, one current posting (service layer), full public payload (initiatives, photos, testimonials, writings), initiative detail route, admin preview.
5. Testimonials CRUD + reorder. Gallery + initiatives: posting, album, reorder, bulk create.
6. Site settings `GET /api/site` (public), `GET/PATCH /api/admin/site`. Dashboard stats.
7. Migration `npm run migrate:redesign` (dry run by default, `--apply`, idempotent, report).
8. Dev seed `npm run seed:dev` (sample data only, refuses production/remote).

## 4. Frontend plan

1. Design tokens (Tailwind 4 `@theme` + CSS variables), self-hosted fonts (Source Serif 4 / Source Sans 3 + Noto Serif / Sans Devanagari).
2. Primitives: Button, Field, Card, Tag, Skeleton, EmptyState, ErrorState, Image (Cloudinary srcset), RichText (DOMPurify), Lightbox, VideoEmbed (click to load), Seo.
3. Public pages: Home feed, About, Postings, Posting, Initiative, Writings, Writing, Gallery, 404.
4. Admin: dashboard, posts (composer + article editor with Tiptap), postings manager + workspace (12 tabs), gallery library, comments, settings, account.
5. Remove retired code and assets after confirming nothing references them.
6. SEO (per-page meta, JSON-LD, canonical, build-time sitemap/robots), Vercel redirects.
7. QA: lint, builds, backend tests, Playwright flows and screenshots (360/768/1440).
