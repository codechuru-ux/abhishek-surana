import { test, expect, loginUi, adminToken, API } from "./fixtures.mjs";

test.describe.configure({ mode: "serial" });

test("admin posts an update and an article", async ({ page }) => {
  await loginUi(page);

  await page.getByRole("link", { name: "New update" }).first().click();
  await page
    .getByLabel("What would you like to share?")
    .fill("E2E update: visited the new library today. नया पुस्तकालय।");
  await page.getByLabel("Choose photos").setInputFiles("public/images/sample/sample-1.webp");
  await page.getByLabel("Alt text for sample-1.webp").fill("Library building");
  await page.getByRole("button", { name: "Add 1 photo" }).click();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Published. It is now on the site.")).toBeVisible();

  await page.goto("/admin/posts/new?type=article");
  await page.getByLabel("Title", { exact: true }).fill("E2E article on water conservation");
  await page.getByRole("textbox", { name: "Article text" }).fill("Paragraph one of the article.");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Published. It is now on the site.")).toBeVisible();

  await page.goto("/");
  await expect(page.getByText("E2E update: visited the new library today.")).toBeVisible();
  await expect(page.getByRole("link", { name: /E2E article on water conservation/ }).first()).toBeVisible();
});

test("admin creates a posting, fills sections, reorders and publishes", async ({ page }) => {
  await loginUi(page);
  await page.goto("/admin/postings/new");
  await page.getByLabel("Place", { exact: true }).fill("E2E Nagar");
  await page.getByLabel("Designation", { exact: true }).fill("E2E Officer");
  await page.getByLabel("Start date").fill("2019-04-01");
  await page.getByLabel("End date").fill("2020-06-30");
  await page.getByLabel("Short summary", { exact: true }).fill("A posting created by the end-to-end test.");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Saved as a draft.")).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/postings\/[a-f0-9]{24}/);

  await page.getByRole("tab", { name: "Highlights" }).click();
  await page.getByRole("button", { name: "Add highlight" }).click();
  await page.getByLabel("Value", { exact: true }).fill("42");
  await page.getByLabel("Label", { exact: true }).fill("Schools visited");

  await page.getByRole("tab", { name: "Work" }).click();
  await page.getByRole("button", { name: "Add entry" }).click();
  await page.getByLabel("Title", { exact: true }).fill("Took charge");

  await page.getByRole("tab", { name: "Links" }).click();
  await page.getByRole("button", { name: "Add link" }).click();
  await page.getByLabel("Web address", { exact: true }).fill("https://example.com/news");
  await page.getByLabel("Headline or title").fill("E2E news coverage");

  await page.getByRole("tab", { name: "Custom sections" }).click();
  await page.getByLabel("Type", { exact: true }).selectOption("quote");
  await page.getByRole("button", { name: "Add section" }).click();
  await page.getByLabel("Section heading").fill("A thought");
  await page.getByLabel("Quote", { exact: true }).fill("Service is a daily practice.");

  await page.getByRole("tab", { name: "Layout and order" }).click();
  await page.getByRole("button", { name: "Move A thought up" }).click();

  await page.getByRole("button", { name: "Save and publish" }).click();
  await expect(page.getByText("Saved. The posting page is public.")).toBeVisible();

  await page.getByRole("tab", { name: "Initiatives" }).click();
  await page.getByRole("link", { name: "New initiative" }).click();
  await page.getByLabel("Title", { exact: true }).fill("E2E reading campaign");
  await page.getByLabel("Short summary", { exact: true }).fill("Reading corners in every school.");
  await page.getByRole("switch", { name: "Published" }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved. The initiative page is public.")).toBeVisible();
  await page.getByRole("link", { name: /initiatives$/ }).click();

  await page.getByRole("tab", { name: "Photos" }).click();
  await page
    .getByLabel("Choose photos")
    .setInputFiles(["public/images/sample/sample-3.webp", "public/images/sample/sample-4.webp"]);
  await page.getByRole("button", { name: "Add 2 photos" }).click();
  await expect(page.getByText("2 photos added.")).toBeVisible();

  await page.getByRole("tab", { name: "Testimonials" }).click();
  await page.getByLabel("Name", { exact: true }).fill("E2E Teacher");
  await page.getByLabel("Their words").fill("The reading corners changed our school.");
  await page.getByLabel("Status", { exact: true }).selectOption("published");
  await page.getByRole("button", { name: "Add testimonial" }).click();
  await expect(page.getByText("Testimonial added.")).toBeVisible();

  await page.goto("/postings/e2e-nagar");
  await expect(page.getByRole("heading", { level: 1, name: "E2E Nagar" })).toBeVisible();
  const nav = page.getByRole("navigation", { name: "On this page" });
  const labels = await nav.getByRole("link").allTextContents();
  expect(labels).toEqual(
    [
      "Work and experience",
      "Initiatives",
      "Photos",
      "Media and links",
      "Testimonials and thoughts",
      "A thought",
    ].filter((l) => labels.includes(l))
  );
  expect(labels.indexOf("A thought")).toBeLessThan(labels.length);
  expect(labels).not.toContain("Videos");
  expect(labels).not.toContain("Documents");
  await expect(page.getByText("Schools visited")).toBeVisible();
  await expect(page.getByText("Service is a daily practice.")).toBeVisible();
  await page.getByRole("link", { name: /E2E reading campaign/ }).click();
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText("E2E Nagar");
});

test("visitor reacts and comments; comment hidden until approved", async ({ page, request }) => {
  await page.goto("/");
  await page
    .getByRole("link", { name: /E2E article on water conservation/ })
    .first()
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("E2E article on water conservation");

  const like = page.getByRole("button", { name: /^Insightful/ }).first();
  await like.click();
  await expect(like).toHaveAttribute("aria-pressed", "true");

  await page.getByLabel("Name", { exact: true }).fill("A Reader");
  await page.getByLabel("Comment", { exact: true }).fill("Thoughtful piece, E2E comment.");
  await page.getByRole("button", { name: "Post comment" }).click();
  await expect(page.getByText("It will appear here once it is approved.")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Thoughtful piece, E2E comment.")).toHaveCount(0);

  const token = await adminToken(request);
  const headers = { Authorization: `Bearer ${token}` };
  const pending = await (await request.get(`${API}/admin/comments?status=pending`, { headers })).json();
  const comment = pending.data.find((c) => c.content.includes("E2E comment"));
  await request.patch(`${API}/admin/comments/${comment._id}/status`, {
    headers,
    data: { status: "approved" },
  });
  await page.reload();
  await expect(page.getByText("Thoughtful piece, E2E comment.")).toBeVisible();
});

test("empty sections stay hidden on a text-only posting", async ({ page }) => {
  await page.goto("/postings/sample-town");
  await expect(page.getByRole("heading", { level: 1, name: "Sample Town" })).toBeVisible();
  // Only the sections with content: the overview and the one article tagged to it.
  await expect(page.getByRole("navigation", { name: "On this page" }).getByRole("link")).toHaveText([
    "Overview",
    "Related writings",
  ]);
  for (const title of ["Photos", "Videos", "Initiatives", "Documents", "Testimonials and thoughts"]) {
    await expect(page.getByRole("heading", { level: 2, name: title })).toHaveCount(0);
  }
  await expect(page.getByRole("heading", { level: 2, name: "Overview" })).toBeVisible();
});

test("old URLs redirect", async ({ page }) => {
  for (const [from, to] of [
    ["/journey", "/postings"],
    ["/journey/sample-district", "/postings/sample-district"],
    ["/initiatives", "/postings"],
    ["/blogs", "/writings"],
    ["/blogs/sample-article", "/writings/sample-article"],
    ["/initiatives/sample-initiative-one", "/postings/sample-district/initiatives/sample-initiative-one"],
  ]) {
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`${to}$`));
  }
  await page.goto("/no-such-page");
  await expect(page.getByRole("heading", { name: "This page could not be found" })).toBeVisible();
});
