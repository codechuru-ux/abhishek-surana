# Handoff: Abhishek Surana, IAS (personal website)

Branch `redesign/personal-site` in both repositories. Nothing has been pushed or deployed, and `main` is unchanged.

## 1. What changed

The site was a thank-you gift. It is now his personal website.

- Removed: the intro splash, the tricolour backgrounds, the thank-you section, Code Churu as site branding,
  "District Administration Churu" titles, placeholder testimonials, the animated videos and 116 MB of unused
  images. The old text is archived in `docs/legacy-content.md`.
- The identity is "Abhishek Surana, IAS" everywhere, with a typographic "AS" monogram.
- The footer always says it is a personal website and not an official government portal, with an optional
  link to official district services. Both are editable in the admin.
- Comments now wait for approval. Before this change they were published immediately.

### Page structure
| Page | What it shows |
|---|---|
| `/` | Feed of updates and articles (All / Updates / Articles), pinned post, profile card, current posting, postings list, articles |
| `/about` | Photo, About text, education, postings |
| `/postings` | Career timeline, newest first |
| `/postings/:slug` | One posting: header, highlights, section menu, sections in your chosen order, earlier/newer posting |
| `/postings/:slug/initiatives/:slug` | One initiative, with breadcrumb |
| `/writings`, `/writings/:slug` | All posts; one post with reactions and comments |
| `/gallery` | All photos, filter by posting |
| Old links | `/journey`, `/initiatives`, `/blogs` and their detail pages redirect to the new addresses |

Posting sections: Overview, Work and experience, Initiatives, Photos, Videos, Media and links, Documents,
Testimonials, Related writings and Custom sections (text, image + text, quote, video, cards). Empty sections
never appear.

## 2. Run locally

Requires Node 20+ and Docker.

```bash
docker run -d --name as-site-mongo -p 127.0.0.1:27018:27017 mongo:7

# Backend: create a local env file. NEVER point a local run at the production database.
cd Abhishek-Surana-Backend-main
npm install
# In .env: MONGODB_URI=mongodb://127.0.0.1:27018/personal_site_dev, NODE_ENV=development,
#          FRONTEND_URL=http://localhost:5173, plus the other names in .env.example
npm run seed:dev     # sample data (local only). Login: admin@example.com / local-dev-password
npm run dev

cd ../Abhishek-Surana-Frontend-main
npm install
VITE_API_URL=http://localhost:5000/api npm run dev
```

Uploads need a Cloudinary account. Use a separate test cloud for local work, never the production one.

### Tests
```bash
cd Abhishek-Surana-Backend-main && npm test && npm run lint
cd Abhishek-Surana-Frontend-main && npm run lint && npm run build && npm run test:e2e
```
`test:e2e` starts its own backend (port 5055, local Docker MongoDB, fake Cloudinary) and frontend (port 5175),
re-seeds sample data and runs all browser tests. Screenshots are saved to `screenshots/<width>/`.

## 3. Environment variables

| Where | New | Purpose |
|---|---|---|
| Backend | `SITE_URL` (optional) | Public site address |
| Backend | `FRONTEND_URL` | One origin, or several separated by commas |
| Backend | `TRUST_PROXY` | Required in production: number of proxies in front of the API (see the backend README) |
| Frontend | `VITE_SITE_URL` | Public address, used for canonical links, share tags and `sitemap.xml` |
| Frontend | `VITE_API_URL` | Unchanged |

`.env` files are not committed. `.env.example` in each repo lists the names.

## 4. Migration (existing production data)

`npm run migrate:redesign` (backend). It only adds or copies data. It never deletes fields or collections.
It is safe to run twice, and the second run changes nothing (this is tested).

What it does: marks old blogs as articles and fills `publishedAt`; copies posting metrics, milestones and
story into highlights, work entries and overview; turns embedded initiatives and photos into initiative pages
and gallery photos; links all existing initiatives and gallery photos to Churu; creates a **draft** Churu
posting if none exists (no dates are invented); adds the Code Churu programmes and startups as custom
sections on Churu; fills empty site settings from the old About page; sets any unreviewed *sample* posting
back to draft; creates the new indexes. It prints a report and saves it to `migration-reports/`.

### Recommended production sequence
1. **Backup**: `mongodump --uri "<production uri>" --out backup-$(date +%F)` (or an Atlas snapshot).
2. **Dry run**: `npm run migrate:redesign` with the production `MONGODB_URI`. Read the report.
3. **Apply**: `npm run migrate:redesign -- --apply --confirm-host=<host shown in step 2>`.
4. **Verify**: open the admin → Postings → Churu; check About, Gallery and a few old blog links.

## 5. Deploy
1. Backend: deploy the branch, set the env vars, then run the migration (section 4).
2. Frontend (Vercel): set `VITE_API_URL` and `VITE_SITE_URL`, then deploy. `vercel.json` has the redirects
   and SPA rewrites.
3. **Rollback**: redeploy the previous frontend and backend builds. The migration only added data, so the old
   code still works with the migrated database. If needed, restore the backup from step 1.

## 6. Content the admin must add
| Page | What to add (Admin → …) |
|---|---|
| Everywhere | Site settings: **short bio**, social links, **official services link** (e.g. the district website), default sharing image |
| About | Check the About text, education, cadre and batch copied from the old site |
| Churu posting | **Start date**, summary, cover, highlights you can verify, then **publish**. Review the Code Churu cards |
| Other postings | Add Jaipur and the earlier postings (Bikaner, Chomu, Abu Road, Jodhpur, as the old About page mentions) |
| Home | First updates and articles. Tag them to postings where relevant |
| Testimonials | Only real quotes, given with permission (the old ones were placeholders) |

## 7. Decisions and what is not completed
All decisions are in `docs/DECISIONS.md`. Not completed, honestly:
- **Share previews per page**: the site is client-rendered, so WhatsApp and Facebook previews show the default
  site title and image, not each article's. Fixing that needs server-side rendering or an edge function.
- **Default share image** `/og-default.png` is referenced but not created. Add a 1200×630 image to `public/`,
  or upload one in Site settings.
- **Drag and drop** reordering was not built. Reliable up/down buttons are used everywhere.
- **Backend dependency advisories** that need major upgrades were left open (decision 26).
- The migration was tested only on in-memory test data. It was **never run against production**.
- Real Cloudinary uploads were not exercised (tests mock Cloudinary). Try one upload on a test cloud first.

## 8. Test results (at handoff)
- Backend: `npm test`: 18/18 pass (auth protection, validation, sanitising, feed and pagination, comments
  moderation and switches, one current posting, empty and draft content hidden, media cleanup, migration
  dry run, apply and idempotency). `npm run lint`: clean.
- Frontend: `npm run lint` clean, `npm run build` OK, `npm audit`: 0 vulnerabilities.
- Playwright: 11/11 pass. Flows: admin posts an update and an article; creates a posting and fills highlights,
  work, links, a custom section, an initiative, photos and a testimonial; reorders and publishes. A visitor
  reacts and comments; the comment stays hidden until approved; empty sections stay hidden; old URLs redirect.
  Every page and the main admin screens at 360/768/1440 px have no horizontal scroll, no broken images
  and no console errors.
- Screenshots: `Abhishek-Surana-Frontend-main/screenshots/` (not committed; re-create with `npm run test:e2e`).
