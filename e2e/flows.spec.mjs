import {
  test,
  expect,
  loginUi,
  adminHeaders,
  noSidewaysScroll,
  settle,
  failUploads,
  expectCloudinaryImage,
  API,
  SAMPLE,
  LIVE_CLOUDINARY,
  expectPreview,
  expectCurrentImage,
  blobAlive,
} from "./fixtures.mjs";
import { ADMIN } from "./env.mjs";

/* One fresh in-memory database per run; the tests build on each other. */
test.describe.configure({ mode: "serial" });

const NEW_PASSWORD = "Changed-e2e-pass2#";
const SAMPLE_2 = "e2e/files/sample-2.webp";

/* Public API reads, to compare what the pages show with what was saved. */
const getJson = async (request, path) => (await (await request.get(`${API}${path}`)).json()).data;
const latestPost = async (request, type) => (await getJson(request, `/posts?type=${type}&limit=1`))[0];

/* Delays the next request to a URL, so the "busy" state can be checked. */
const slowDown = (page, url, ms = 1200) =>
  page.route(
    url,
    async (route) => {
      await new Promise((resolve) => setTimeout(resolve, ms));
      await route.continue();
    },
    { times: 1 }
  );

test("an empty site shows its empty states", async ({ page }) => {
  await page.goto("/postings");
  await expect(page.getByText(/no postings|appear here soon/i).first()).toBeVisible();

  await page.goto("/writings");
  await expect(page.getByText("No updates yet.")).toBeVisible();
  const stats = page.getByRole("complementary", { name: "Blog statistics" });
  await expect(stats.getByText("Total Articles")).toBeVisible();
  await expect(stats.getByText("None published yet")).toHaveCount(2);

  // Home: the live feed has an empty state for each type, and no "Blogs" subsection.
  await page.goto("/");
  const feed = page.locator("#home-live-feed");
  await expect(feed.getByText("No updates yet.")).toBeVisible();
  await expect(feed.getByText("No articles yet.")).toBeVisible();
  const homeNav = page.getByRole("navigation", { name: "On this page" });
  await expect(homeNav.getByRole("link", { name: "Live Feed" })).toBeAttached();
  await expect(homeNav.getByRole("link", { name: "Blogs", exact: true })).toHaveCount(0);

  await loginUi(page);
  await page.goto("/admin/photos");
  await expect(page.getByText("Add a posting first. Photos belong to a district.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Add Photo" })).toHaveCount(0);
  await page.getByRole("link", { name: "Add a posting" }).click();
  await expect(page).toHaveURL(/\/admin\/postings\/new$/);
});

test("admin sidebar: six sections in order, View Site and Sign Out at the very bottom", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await loginUi(page);
  const sidebar = page.getByTestId("sidebar");
  const links = sidebar.getByRole("navigation", { name: "Admin" }).getByRole("listitem");
  await expect(links).toHaveText(["Dashboard", "My Blog", "Postings", "Photos", "Initiatives", "My Account"]);

  const actions = sidebar.getByTestId("sidebar-actions");
  await expect(actions.getByRole("link", { name: "View Site" })).toBeVisible();
  await expect(actions.getByRole("button", { name: "Sign Out" })).toBeVisible();
  const box = await actions.boundingBox();
  const last = await links.last().boundingBox();
  expect(800 - (box.y + box.height), "actions sit at the bottom of the screen").toBeLessThanOrEqual(17);
  expect(last.y + last.height, "no overlap with the sections").toBeLessThan(box.y);
  // Still at the bottom on a long page, after scrolling.
  await page.mouse.wheel(0, 2000);
  expect((await actions.boundingBox()).y).toBeCloseTo(box.y, 0);

  // Phones: the menu fills the screen below the bar, actions at its bottom.
  await page.setViewportSize({ width: 390, height: 700 });
  await page.getByRole("button", { name: "Open menu" }).click();
  const mobile = page.getByTestId("sidebar-actions").last();
  await expect(mobile.getByRole("button", { name: "Sign Out" })).toBeVisible();
  const phone = await mobile.boundingBox();
  expect(700 - (phone.y + phone.height)).toBeLessThanOrEqual(13);
  await page.getByRole("button", { name: "Close menu" }).click();
});

test("admin adds two postings; only one is current; images are saved", async ({ page, request }) => {
  await loginUi(page);
  await page.getByRole("link", { name: "Postings" }).first().click();
  await expect(page.getByText("No postings yet. Add the first district.")).toBeVisible();

  await page.goto("/admin/postings/new");
  await settle(page);
  // Required fields: the button waits for them, and says which are missing.
  const add = page.getByRole("button", { name: "Add posting" });
  await expect(add).toBeDisabled();
  await expect(
    page.getByText("To continue, fill in: District Name, Post / Designation, Description.")
  ).toBeVisible();
  await page.getByLabel("District Name").focus();
  await page.keyboard.press("Tab");
  await expect(page.getByText("Enter district name.")).toBeVisible();
  await expect(page.getByLabel("District Name")).toHaveAttribute("aria-invalid", "true");

  await page.getByLabel("District Name").fill("Churu");
  await page.getByRole("switch", { name: /Set as Current/ }).click();
  await page.getByLabel("Tagline").fill("Where the desert meets the sky");
  await page.getByLabel("Post / Designation").fill("District Collector & Magistrate");
  await page.getByLabel("Description").fill("Churu district introduction for the test.");
  await page.getByLabel("Hero Image").setInputFiles(SAMPLE);
  await expectPreview(page);
  await expect(page.getByText("sample-1.webp")).toBeVisible();
  await expect(page.getByText("New image", { exact: true })).toBeVisible();
  await expect(add).toBeEnabled();
  await add.click();
  await expect(page.getByText("Posting added.")).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/postings$/);

  // The saved Cloudinary image shows in the admin list, and again after a refresh.
  const churu = await getJson(request, "/districts/churu");
  expect(churu.heroImage?.publicId).toBeTruthy();
  const card = page.getByRole("listitem").filter({ hasText: "Where the desert meets the sky" });
  await expectCloudinaryImage(card.locator("img").first(), churu.heroImage.publicId);
  await page.reload();
  await expectCloudinaryImage(card.locator("img").first(), churu.heroImage.publicId);

  await page.getByRole("link", { name: "Add Posting" }).click();
  await settle(page);
  await page.getByLabel("District Name").fill("Jaipur");
  await page.getByLabel("Post / Designation").fill("Chief Executive Officer, Zila Parishad");
  await page.getByLabel("Description").fill("Jaipur posting for the test.");
  await page.getByRole("button", { name: "Add posting" }).click();
  await expect(page.getByText("Posting added.")).toBeVisible();

  // A second posting with the same name is refused, under the field.
  await page.getByRole("link", { name: "Add Posting" }).click();
  await settle(page);
  await page.getByLabel("District Name").fill("Churu");
  await page.getByLabel("Post / Designation").fill("Anything");
  await page.getByLabel("Description").fill("Duplicate.");
  await page.getByRole("button", { name: "Add posting" }).click();
  await expect(page.getByLabel("District Name")).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByLabel("Post / Designation")).toHaveValue("Anything"); // kept after the error
  page.once("dialog", (dialog) => dialog.accept()); // unsaved changes
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page).toHaveURL(/\/admin\/postings$/);

  await expect(page.getByRole("heading", { name: "Churu" })).toBeVisible();
  await expect(page.getByText("Current", { exact: true })).toHaveCount(1);

  // The public district page shows the same Cloudinary hero image.
  await page.goto("/postings/churu");
  await expectCloudinaryImage(page.locator("figure img").first(), churu.heroImage.publicId);
});

test("editing a posting keeps its values and image unless one is replaced", async ({ page, request }) => {
  await loginUi(page);
  await page.goto("/admin/postings");
  await page.getByRole("link", { name: "Edit Churu" }).click();
  await settle(page);
  await expect(page.getByLabel("District Name")).toHaveValue("Churu");
  await expect(page.getByLabel("Tagline")).toHaveValue("Where the desert meets the sky");
  await expect(page.getByLabel("Description")).toHaveValue("Churu district introduction for the test.");
  await expect(page.getByRole("switch", { name: /Set as Current/ })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByText("Current image", { exact: true })).toBeVisible();
  await expectCurrentImage(page, (await getJson(request, "/districts/churu")).heroImage.publicId);

  // Nothing changed: nothing is sent.
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Nothing to save: no changes.")).toBeVisible();

  // A text change keeps the image.
  const before = (await getJson(request, "/districts/churu")).heroImage.publicId;
  await page.getByLabel("Tagline").fill("Where the desert meets the open sky");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Posting saved.")).toBeVisible();
  const kept = await getJson(request, "/districts/churu");
  expect(kept.heroImage.publicId).toBe(before);
  expect(kept.description).toBe("Churu district introduction for the test.");

  // Replacing the image: shown as new, then saved, then on the public page.
  await page.getByRole("link", { name: "Edit Churu" }).click();
  await settle(page);
  await page.getByLabel("Hero Image").setInputFiles(SAMPLE_2);
  await expectPreview(page);
  await expect(page.getByText("Replaces the current image when you save.")).toBeVisible();
  // The earlier "Posting saved." toast may still be showing: wait for this save itself.
  const saved = page.waitForResponse(
    (r) => r.request().method() === "PATCH" && /\/admin\/districts\//.test(r.url())
  );
  await page.getByRole("button", { name: "Save changes" }).click();
  expect((await saved).ok()).toBe(true);
  await expect(page).toHaveURL(/\/admin\/postings$/);
  const replaced = await getJson(request, "/districts/churu");
  expect(replaced.heroImage.publicId).not.toBe(before);
  expect(replaced.tagline).toBe("Where the desert meets the open sky");
  await page.goto("/postings/churu");
  await expectCloudinaryImage(page.locator("figure img").first(), replaced.heroImage.publicId);
});

test("a new posting with no content still has its navbar, overview and empty sections", async ({ page }) => {
  await page.goto("/postings/jaipur");
  await expect(page.getByRole("heading", { level: 1, name: "Jaipur" })).toBeVisible();
  const nav = page.getByRole("navigation", { name: "On this page" });
  // The breadcrumb ("Postings") comes first, then the three sections, always.
  await expect(nav.getByRole("listitem").getByRole("link")).toHaveText([
    "Postings",
    "Overview",
    "Initiatives",
    "Photos",
  ]);

  const overview = page.locator("#overview");
  await expect(overview.getByText("Chief Executive Officer, Zila Parishad")).toBeVisible();
  await expect(overview.getByText("Jaipur posting for the test.")).toBeVisible();
  await expect(overview.getByText("Earlier", { exact: true })).toBeVisible();
  await expect(overview.getByText("An earlier posting")).toBeVisible();

  await expect(page.locator("#initiatives").getByText("Yet to be uploaded")).toBeVisible();
  await expect(page.locator("#photos").getByText("Photos coming soon")).toBeVisible();

  await nav.getByRole("link", { name: "Photos" }).click();
  await expect(page).toHaveURL(/#photos$/);
  await expect(nav.getByRole("link", { name: "Photos" })).toHaveAttribute("aria-current", "true");
});

test("admin adds a photo and an initiative to Churu; a failed upload is not a success", async ({
  page,
  request,
}) => {
  await loginUi(page);
  await page.goto("/admin/photos");
  // The current posting is chosen by default and written to the address.
  await expect(page).toHaveURL(/district=[a-f0-9]{24}/);
  await expect(page.getByRole("button", { name: /Churu/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("No photos for Churu yet.")).toBeVisible();

  await page.getByRole("link", { name: "Add Photo" }).click();
  await settle(page);
  await expect(page.getByText("Adding to:")).toContainText("Churu");
  await page.getByLabel("Title").fill("Morning at the Collectorate");
  await page.getByLabel("Description").fill("Staff gather before the public hearing.");
  await expect(page.getByRole("button", { name: "Add photo" })).toBeDisabled();
  await expect(page.getByText("To continue, fill in: Image.")).toBeVisible();
  // Select: the preview shows at once. Replace: a new preview, the old address revoked.
  await page.getByLabel("Image", { exact: true }).setInputFiles(SAMPLE);
  const firstPreview = await expectPreview(page);
  await page.getByLabel("Image", { exact: true }).setInputFiles(SAMPLE_2);
  const secondPreview = await expectPreview(page);
  expect(secondPreview).not.toBe(firstPreview);
  await expect(page.getByText("sample-2.webp")).toBeVisible();
  expect(await blobAlive(page, firstPreview), "the replaced preview is released").toBe(false);
  // Remove: the preview and the file are gone, the form waits for an image again.
  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByRole("img", { name: "Preview of the chosen image" })).toHaveCount(0);
  await expect(page.getByText("Choose an image or drop it here")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add photo" })).toBeDisabled();
  expect(await blobAlive(page, secondPreview), "the removed preview is released").toBe(false);
  await page.getByLabel("Image", { exact: true }).setInputFiles(SAMPLE);
  await expectPreview(page);

  if (!LIVE_CLOUDINARY) {
    // Image storage fails: the server's message, no success, everything kept for a retry.
    await failUploads(request);
    await page.getByRole("button", { name: "Add photo" }).click();
    await expect(page.getByRole("alert")).toContainText("The image could not be uploaded. Please try again.");
    await expect(page.getByText("Photo added to Churu.")).toHaveCount(0);
    await expect(page).toHaveURL(/\/admin\/photos\/new/);
    await expect(page.getByLabel("Title")).toHaveValue("Morning at the Collectorate");
    await expect(page.getByText("sample-1.webp")).toBeVisible();
    await expectPreview(page);
    const churu = await getJson(request, "/districts/churu");
    expect(churu.counts.photos, "nothing was saved").toBe(0);
  }

  // While it saves, the button is busy and a second click sends nothing more.
  let sent = 0;
  page.on("request", (r) => r.method() === "POST" && r.url().endsWith("/api/admin/photos") && sent++);
  await slowDown(page, "**/api/admin/photos");
  const submit = page.getByRole("button", { name: /Add photo|Uploading…|Processing…/ });
  await submit.click();
  await expect(submit).toBeDisabled();
  await expect(submit).toHaveText(/Uploading…|Processing…/);
  await submit.click({ force: true }).catch(() => {});
  await expect(page.getByText("Photo added to Churu.")).toBeVisible();
  expect(sent, "one request").toBe(1);

  const photo = (await getJson(request, "/districts/churu/photos")).find(
    (p) => p.title === "Morning at the Collectorate"
  );
  const item = page.getByRole("listitem").filter({ hasText: "Morning at the Collectorate" });
  await expectCloudinaryImage(item.locator("img"), photo.image.publicId);

  // Editing without a change sends nothing; the image stays.
  await item.getByRole("link", { name: /Edit/ }).click();
  await settle(page);
  await expect(page.getByLabel("Title")).toHaveValue("Morning at the Collectorate");
  await expectCurrentImage(page, photo.image.publicId);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Nothing to save: no changes.")).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page).toHaveURL(/\/admin\/photos\?district=/);

  await page.goto("/admin/photos/new");
  await expect(page.getByText("Choose a district first.")).toBeVisible();

  await page.goto("/admin/initiatives");
  await page.getByRole("link", { name: "Add Initiative" }).click();
  await settle(page);
  await page.getByLabel("Title").fill("Mission Paani");
  await page.getByLabel("Tagline").fill("Reviving 200 village ponds before the monsoon");
  await page.getByLabel("Description").fill("Line one of the story.\nLine two of the story.");
  await page.getByLabel("Image", { exact: true }).setInputFiles(SAMPLE);
  await expectPreview(page);
  await page.getByRole("button", { name: "Add initiative" }).click();
  await expect(page.getByText("Initiative added to Churu.")).toBeVisible();

  // Public: on Churu's page, with its Cloudinary image, and not on Jaipur's.
  await page.goto("/postings/churu");
  await expectCloudinaryImage(
    page.getByRole("button", { name: "Open photograph: Morning at the Collectorate" }).locator("img"),
    photo.image.publicId
  );
  await page.getByRole("button", { name: /Mission Paani/ }).click();
  const initiative = await getJson(request, "/districts/churu/initiatives/mission-paani");
  await expectCloudinaryImage(
    page.getByRole("dialog", { name: "Mission Paani" }).locator("img").first(),
    initiative.image.publicId
  );
  await page.keyboard.press("Escape");
  await page.goto("/postings/jaipur");
  await expect(page.getByText("Photos coming soon")).toBeVisible();
  await expect(page.getByText("Morning at the Collectorate")).toHaveCount(0);
});

test("admin publishes an update and an article, edits them and replaces an image", async ({
  page,
  request,
}) => {
  await loginUi(page);
  await page.goto("/admin/blog");
  await expect(page.getByText("No updates yet.")).toBeVisible();
  await page.getByRole("link", { name: "Create Update" }).click();
  await settle(page);
  await expect(page).toHaveURL(/\/admin\/blog\/new\?type=update$/);
  await expect(page.getByRole("button", { name: "Publish" })).toBeDisabled();
  await page.getByLabel("Title").fill("Visited the new library today");
  await page.getByLabel("Description").fill("नया पुस्तकालय। The library opens to everyone on Monday.");
  await page.getByLabel("Image").setInputFiles(SAMPLE);
  await expectPreview(page);
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Update published.")).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/blog$/);

  const update = await latestPost(request, "update");
  const row = page.getByRole("listitem").filter({ hasText: "Visited the new library today" });
  await expectCloudinaryImage(row.locator("img"), update.image.publicId);

  await page.getByRole("button", { name: "Articles" }).click();
  await expect(page).toHaveURL(/type=article/);
  await expect(page.getByText("No articles yet.")).toBeVisible();
  await page.getByRole("link", { name: "Create Article" }).click();
  await settle(page);
  await page.getByLabel("Title").fill("On water conservation");
  await page.getByLabel("Description").fill("Paragraph one of the article.");
  await page.getByLabel("External link", { exact: true }).fill("not a link");
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("External link", { exact: true })).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("button", { name: "Publish" })).toBeDisabled();
  await page.getByLabel("External link", { exact: true }).fill("https://example.com/report");
  await page.getByLabel("Image").setInputFiles(SAMPLE);
  await expectPreview(page);
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Article published.")).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/blog\?type=article$/);

  // Edit: remove the link (sent as "") and change the title; the image stays.
  const article = await latestPost(request, "article");
  await page.getByRole("link", { name: 'Edit "On water conservation"' }).click();
  await settle(page);
  await expect(page.getByLabel("External link", { exact: true })).toHaveValue("https://example.com/report");
  await expectCurrentImage(page, article.image.publicId);
  await page.getByLabel("Title").fill("On water conservation in Churu");
  await page.getByLabel("External link", { exact: true }).fill("");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Article saved.")).toBeVisible();
  await expect(page.getByText("On water conservation in Churu")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open the external link" })).toHaveCount(0);
  const edited = await latestPost(request, "article");
  expect(edited.image.publicId).toBe(article.image.publicId);
  expect(edited.description).toBe("Paragraph one of the article.");

  // Replace the update's image; the public page shows the new one, also after a refresh.
  await page.goto("/admin/blog");
  await page.getByRole("link", { name: 'Edit "Visited the new library today"' }).click();
  await settle(page);
  await expectCurrentImage(page, update.image.publicId);
  await page.getByLabel("Image").setInputFiles(SAMPLE_2);
  await expectPreview(page);
  await expect(page.getByText("New image", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Update saved.")).toBeVisible();
  const replaced = await latestPost(request, "update");
  expect(replaced.image.publicId).not.toBe(update.image.publicId);
  await page.goto("/writings");
  const card = page.getByRole("article", { name: "Visited the new library today" });
  await expectCloudinaryImage(card.locator("img").last(), replaced.image.publicId);
  await page.reload();
  await expectCloudinaryImage(card.locator("img").last(), replaced.image.publicId);

  // Search stays within the type.
  await page.goto("/admin/blog?type=article");
  await page.getByRole("searchbox").fill("library");
  await expect(page).toHaveURL(/search=library/);
  await expect(page.getByText('No articles match "library".')).toBeVisible();
});

test("home live feed: the two newest updates and the two newest articles", async ({ page, request }) => {
  const headers = await adminHeaders(request);
  const add = async (title) => {
    const res = await request.post(`${API}/admin/posts`, {
      headers,
      multipart: { type: "update", title, description: `${title}.` },
    });
    expect(res.ok()).toBe(true);
    return (await res.json()).data.id;
  };
  await add("An older-looking second update");
  // A third, newest update: only the two newest may show. Removed again at the end.
  const third = await add("A third update for the feed");

  await page.goto("/");
  const feed = page.locator("#home-live-feed");
  const updates = feed.getByRole("region", { name: "Latest updates" });
  const articles = feed.getByRole("region", { name: "Latest articles" });
  await expect(updates.getByRole("link")).toHaveText([
    /A third update for the feed/,
    /An older-looking second update/,
  ]);
  await expect(updates.getByText("Visited the new library today")).toHaveCount(0);
  // Only one article exists: it shows alone, without breaking the layout.
  await expect(articles.getByRole("link")).toHaveText([/On water conservation in Churu/]);
  // A compact preview: title and description only.
  await expect(feed.getByTitle("Views")).toHaveCount(0);
  await expect(feed.getByRole("button", { name: /Heart|Insightful/ })).toHaveCount(0);
  await expect(updates.locator("img")).toHaveCount(0);
  await expect(page.getByText("Thoughts & articles")).toHaveCount(0);

  expect((await request.delete(`${API}/admin/posts/${third}`, { headers })).ok()).toBe(true);
  await page.reload();
  await expect(updates.getByRole("link")).toHaveText([
    /An older-looking second update/,
    /Visited the new library today/,
  ]);

  await page
    .getByRole("navigation", { name: "On this page" })
    .getByRole("link", { name: "Live Feed" })
    .click();
  await expect(page).toHaveURL(/#home-live-feed$/);
});

test("visitors: district pages, initiative popup, views and reactions", async ({ page, request }) => {
  await page.goto("/postings");
  await expect(page.getByRole("link", { name: /Churu/ }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Jaipur/ }).first()).toBeVisible();

  await page.goto("/postings/churu");
  await expect(page.getByRole("heading", { level: 1, name: "Churu" })).toBeVisible();
  await expect(page.getByText("Where the desert meets the open sky").first()).toBeVisible();
  await page.getByRole("button", { name: /Mission Paani/ }).click();
  await expect(page).toHaveURL(/\/postings\/churu\/initiatives\/mission-paani$/);
  const modal = page.getByRole("dialog", { name: "Mission Paani" });
  await expect(modal.getByText("Line two of the story.")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/postings\/churu$/);
  await page.goto("/postings/churu/initiatives/mission-paani");
  await expect(page.getByRole("dialog", { name: "Mission Paani" })).toBeVisible();
  await page.goto("/postings/churu/initiatives/no-such-thing");
  await expect(page).toHaveURL(/\/postings\/churu$/);
  await page.getByRole("button", { name: "Open photograph: Morning at the Collectorate" }).click();
  await expect(page.getByRole("dialog", { name: "Photo viewer" })).toBeVisible();
  await page.keyboard.press("Escape");

  await page.goto("/initiatives/old-address");
  await expect(page).toHaveURL(/\/postings$/);
  await page.goto("/gallery");
  await expect(
    page.getByRole("button", { name: "Open photograph: Morning at the Collectorate" })
  ).toBeVisible();

  // Blogs: one batch view request for the cards shown; the totals come from the server.
  const library = await getJson(request, "/posts/visited-the-new-library-today");
  let batches = 0;
  page.on("request", (r) => r.url().endsWith("/api/posts/views") && batches++);
  const counted = page.waitForResponse((r) => r.url().endsWith("/api/posts/views"));
  await page.goto("/writings");
  const first = await counted;
  const { postIds } = first.request().postDataJSON();
  const { data } = await first.json();
  expect(postIds.length, "every update card shown").toBe(2);
  expect(
    data.views.every((v) => v.counted),
    "a new visitor counts once per post"
  ).toBe(true);
  const mine = data.views.find((v) => v.postId === library.id);
  expect(mine.views, "one more view, from the server").toBe(library.views + 1);
  const card = page.getByRole("article", { name: "Visited the new library today" });
  await expect(card.getByTitle("Views")).toHaveText(new RegExp(`^${mine.views}\\s*views$`));
  await page.waitForTimeout(500);
  expect(batches, "no duplicate tracking requests").toBe(1);

  // A refresh asks again but adds nothing (the server's 6-hour window).
  const again = page.waitForResponse((r) => r.url().endsWith("/api/posts/views"));
  await page.reload();
  const second = await (await again).json();
  expect(second.data.views.every((v) => !v.counted)).toBe(true);
  await expect(card.getByTitle("Views")).toHaveText(new RegExp(`^${mine.views}\\s*views$`));

  const stats = page.getByRole("complementary", { name: "Blog statistics" });
  await expect(stats).toContainText("Total Articles1");
  await expect(stats).toContainText("Total Updates2");

  await page.goto("/writings?type=article");
  await expect(page.getByText("On water conservation in Churu")).toBeVisible();
  await expect(page.getByText("Visited the new library today")).toHaveCount(0);

  const opened = page.waitForResponse((r) => /\/posts\/[a-f0-9]{24}\/view$/.test(r.url()));
  await page.goto("/writings/visited-the-new-library-today");
  expect((await opened).ok()).toBe(true);
  await expect(page.getByRole("heading", { level: 1, name: "Visited the new library today" })).toBeVisible();

  // Heart: the colour and count change at once, before the server answers.
  let puts = 0;
  const log = [];
  page.on("request", (r) => {
    if (r.method() === "PUT" && r.url().endsWith("/reaction")) {
      puts++;
      log.push(r.postData());
    }
  });
  const heart = page.getByRole("button", { name: /^Heart \(/ });
  await expect(heart).toHaveAttribute("aria-label", "Heart (0)");
  await slowDown(page, "**/reaction", 1500);
  let answered = page.waitForResponse((r) => r.url().endsWith("/reaction"));
  await heart.click();
  await expect(heart).toHaveAttribute("aria-label", "Heart (1)", { timeout: 300 }); // well before the 1.5 s answer
  await expect(heart).toHaveAttribute("aria-pressed", "true");
  await expect(heart).toHaveAttribute("data-anim", /\d+/);
  await answered;
  await expect(page.getByRole("button", { name: "Heart (1)" })).toHaveAttribute("aria-pressed", "true");
  expect(puts).toBe(1);

  // Three quick clicks (off, on, off): the screen follows each one, the requests never
  // overlap, and only the final choice is sent after the running one.
  puts = 0;
  log.length = 0;
  await slowDown(page, "**/reaction", 800);
  await heart.evaluate((el) => {
    el.click();
    el.click();
    el.click();
  });
  await expect(heart).toHaveAttribute("aria-label", "Heart (0)", { timeout: 300 });
  await expect(heart).toHaveAttribute("aria-pressed", "false");
  await page.waitForTimeout(1500);
  expect(puts, `at most two requests: ${log.join(" | ")}`).toBeLessThanOrEqual(2);
  expect(JSON.parse(log.at(-1)).reaction, "the last request is the final choice").toBe(null);
  await page.reload();
  await expect(page.getByRole("button", { name: "Heart (0)" })).toHaveAttribute("aria-pressed", "false");

  // The lightbulb replaces thumbs up and switches the reaction.
  const bulb = page.getByRole("button", { name: /^Insightful \(/ });
  await bulb.click();
  await expect(page.getByRole("button", { name: "Insightful (1)" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Heart (0)" })).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("button", { name: /Thumbs up/ })).toHaveCount(0);
  for (const name of ["Insightful (1)", "Heart (0)"])
    await expect(page.getByRole("button", { name }).locator("svg"), `${name}: one icon`).toHaveCount(1);

  // A failed request: the instant change is undone, with a message and a retry.
  await page.route("**/reaction", (route) => route.fulfill({ status: 500, body: "{}" }), { times: 1 });
  await bulb.click();
  await expect(page.getByText("Your reaction could not be saved.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Insightful (1)" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("button", { name: "Insightful (0)" })).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Insightful (0)" }).click();
  await expect(page.getByRole("button", { name: "Insightful (1)" })).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.getByRole("button", { name: "Insightful (1)" })).toHaveAttribute("aria-pressed", "true");

  // Only the two allowed keys are ever stored.
  const keys = await page.evaluate(() => [Object.keys(localStorage).sort(), Object.keys(sessionStorage)]);
  expect(keys[0].every((k) => ["as_theme", "visitor_id"].includes(k))).toBe(true);
  expect(keys[1]).toEqual([]);
});

test("an image that cannot be loaded shows a clean placeholder", async ({ page }) => {
  await page.route(/res\.cloudinary\.com/, (route) => route.fulfill({ status: 404, body: "" }));
  await page.goto("/writings");
  const card = page.getByRole("article", { name: "Visited the new library today" });
  await card.scrollIntoViewIfNeeded();
  await expect(card.locator("svg.lucide-image-off")).toBeVisible();
  const broken = await page.evaluate(
    () =>
      [...document.images].filter((img) => img.complete && img.currentSrc && img.naturalWidth === 0).length
  );
  expect(broken, "no broken-image icons").toBe(0);
});

test("blog statistics move with the Blogs bar and stop before the footer", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/writings");
  await settle(page);
  const measure = () =>
    page.evaluate(() => {
      const bar = document.querySelector(".page-nav-capsule").getBoundingClientRect();
      const aside = document.querySelector('[aria-label="Blog statistics"]').getBoundingClientRect();
      const column = document
        .querySelector('[aria-label="Blog statistics"]')
        .parentElement.getBoundingClientRect();
      const footer = document.querySelector("footer").getBoundingClientRect();
      return {
        bar: bar.top,
        top: aside.top,
        bottom: aside.bottom,
        end: column.bottom,
        footer: footer.top,
        y: window.scrollY,
      };
    });
  const start = await measure();
  const gap = start.top - start.bar;
  const max = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  let stuckSeen = false;
  let stoppedSeen = false;
  for (let y = 0; y <= max; y += 20) {
    await page.evaluate((to) => window.scrollTo(0, to), y);
    await page.evaluate(() => new Promise(requestAnimationFrame));
    const m = await measure();
    expect(m.bottom, `never over the footer at ${y}`).toBeLessThan(m.footer);
    if (m.end - m.bottom > 1) {
      // Until the listing's column ends, the cards keep the same distance below the
      // bar: they start sticking on the same frame as the bar and move with it, and
      // the bar never covers them.
      expect(Math.abs(m.top - m.bar - gap), `in step with the bar at ${y}`).toBeLessThan(1.5);
      expect(m.top, `clear of the bar at ${y}`).toBeGreaterThanOrEqual(m.bar + 56);
    } else stoppedSeen = true; // at the end of the column they stop, before the footer, and scroll away with the page
    if (m.bar <= 12.5 && m.y > 0) stuckSeen = true;
  }
  expect(stuckSeen, "the bar reached its sticky position").toBe(true);
  expect(stoppedSeen, "the cards reached the end of their column").toBe(true);

  // Phones: the cards sit above the list and do not stick.
  await page.setViewportSize({ width: 390, height: 800 });
  await page.evaluate(() => window.scrollTo(0, 0));
  expect(
    await page.evaluate(
      () => getComputedStyle(document.querySelector('[aria-label="Blog statistics"]')).position
    )
  ).toBe("static");
});

test("the admin list shows views and reactions; deleting asks first and updates the totals", async ({
  page,
  request,
}) => {
  await loginUi(page);
  await page.goto("/admin/blog");
  const row = page.getByRole("listitem").filter({ hasText: "Visited the new library today" });
  await expect(row.getByText("Views:")).toBeAttached();
  await expect(row.getByTitle("Insightful")).toContainText("1");

  const headers = await adminHeaders(request);
  const extra = await request.post(`${API}/admin/posts`, {
    headers,
    multipart: { type: "update", title: "A short-lived update", description: "To be deleted." },
  });
  expect(extra.ok()).toBe(true);
  await page.reload();
  await page.getByRole("button", { name: 'Delete "A short-lived update"' }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toContainText("Delete this update?");
  await expect(dialog).toContainText("Its image, reactions and views are deleted too.");
  await dialog.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("Update deleted.")).toBeVisible();
  await expect(page.getByText("A short-lived update")).toHaveCount(0);

  await page.goto("/writings");
  await expect(page.getByRole("complementary", { name: "Blog statistics" })).toContainText("Total Updates2");

  await page.goto("/admin/postings");
  await page.getByRole("button", { name: "Delete Churu" }).click();
  await expect(page.getByRole("alertdialog")).toContainText(
    "This also deletes its 1 photos and 1 initiatives and all their images. This cannot be undone."
  );
  await page.getByRole("button", { name: "Cancel" }).click();
});

test("my account: password rules, change, and the website theme", async ({ page, browser }) => {
  await loginUi(page);
  await page.getByRole("link", { name: "My Account", exact: true }).click();
  await settle(page);
  const change = page.getByRole("button", { name: "Change password" });
  await expect(change).toBeDisabled();

  await page.getByLabel("Current password", { exact: true }).fill("wrong-password-1!");
  await page.getByLabel("New password", { exact: true }).fill("short");
  await expect(page.getByRole("listitem").filter({ hasText: "10 to 72 characters" })).toContainText(
    "(not yet)"
  );
  await page.getByLabel("New password", { exact: true }).fill(NEW_PASSWORD);
  await expect(page.getByRole("listitem").filter({ hasText: "10 to 72 characters" })).toContainText("(done)");
  await page.getByLabel("Confirm new password", { exact: true }).fill("Something-else-1!");
  await page.keyboard.press("Tab");
  await expect(page.getByText("The two new passwords do not match.")).toBeVisible();
  await expect(change).toBeDisabled();
  await page.getByLabel("Confirm new password", { exact: true }).fill(NEW_PASSWORD);
  await change.click();
  await expect(page.getByLabel("Current password", { exact: true })).toHaveAttribute("aria-invalid", "true");

  // A second browser stays signed in until the password changes.
  const other = await browser.newPage();
  await loginUi(other);

  await page.getByLabel("Current password", { exact: true }).fill(ADMIN.password);
  await change.click();
  await expect(
    page.getByText("Password changed. You stay signed in here; other browsers were signed out.")
  ).toBeVisible();

  await other.getByRole("link", { name: "My Blog", exact: true }).click();
  await expect(other).toHaveURL(/\/admin$/);
  await expect(other.getByText("Your session ended. Please sign in again.")).toBeVisible();
  await other.close();

  // The admin panel's theme: only the admin panel changes.
  await page.getByRole("radio", { name: /Dark/ }).click();
  await expect(page.getByRole("radio", { name: /Dark/ })).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const visitor = await browser.newPage();
  await visitor.goto("/");
  await expect(visitor.locator("html")).toHaveAttribute("data-theme", "light");

  // The visitor's own switch in the main navbar: the public site only, remembered on reload.
  await visitor.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(visitor.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(visitor.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#0d1922");
  await visitor.reload();
  await expect(visitor.locator("html")).toHaveAttribute("data-theme", "dark");
  await visitor.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(visitor.locator("html")).toHaveAttribute("data-theme", "light");
  await visitor.close();

  // Back in the admin panel, still dark; switching it to light leaves visitors alone.
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("radio", { name: /Light/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await page.getByRole("button", { name: "Sign Out" }).first().click();
  await expect(page).toHaveURL(/\/admin$/);
  await loginUi(page, NEW_PASSWORD);
});

for (const width of [360, 768, 1280]) {
  test(`no sideways scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 });
    for (const path of [
      "/",
      "/about",
      "/postings",
      "/postings/churu",
      "/postings/jaipur",
      "/writings",
      "/writings?type=article",
      "/gallery",
    ]) {
      await page.goto(path);
      await settle(page);
      await noSidewaysScroll(page, path);
      const broken = await page.evaluate(() =>
        [...document.images]
          .filter((img) => img.complete && img.currentSrc && img.naturalWidth === 0)
          .map((img) => img.currentSrc)
      );
      expect(broken, `${path}: no broken images`).toEqual([]);
    }
    await loginUi(page, NEW_PASSWORD);
    for (const path of [
      "/admin/dashboard",
      "/admin/blog",
      "/admin/blog/new?type=article",
      "/admin/postings",
      "/admin/postings/new",
      "/admin/photos",
      "/admin/photos/new",
      "/admin/initiatives",
      "/admin/account",
    ]) {
      await page.goto(path);
      await settle(page);
      await noSidewaysScroll(page, path);
    }
  });
}

test("deleting a posting removes it, its photos and initiatives, from every page", async ({
  page,
  request,
}) => {
  await loginUi(page, NEW_PASSWORD);
  await page.goto("/admin/postings");
  await page.getByRole("button", { name: "Delete Churu" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("Churu deleted.")).toBeVisible();

  await page.goto("/gallery");
  await settle(page);
  await expect(page.getByText("Morning at the Collectorate")).toHaveCount(0);
  await page.goto("/postings/churu");
  await expect(page.getByRole("heading", { level: 1, name: "Churu" })).toHaveCount(0);

  // Clean up the rest through the API (with real Cloudinary this deletes the test images too).
  const headers = await adminHeaders(request, NEW_PASSWORD);
  for (const type of ["update", "article"]) {
    const list = await (await request.get(`${API}/admin/posts?type=${type}&limit=50`, { headers })).json();
    for (const post of list.data)
      expect((await request.delete(`${API}/admin/posts/${post.id}`, { headers })).ok()).toBe(true);
  }
  const districts = await (await request.get(`${API}/admin/districts?limit=100`, { headers })).json();
  for (const d of districts.data)
    expect((await request.delete(`${API}/admin/districts/${d.id}`, { headers })).ok()).toBe(true);
  expect(await getJson(request, "/posts/stats")).toEqual({ updates: 0, articles: 0, total: 0 });
});
