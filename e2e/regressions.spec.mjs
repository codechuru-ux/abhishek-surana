import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  [390, 844],
  [1280, 760],
];

for (const [width, height] of VIEWPORTS) {
  test(`photo viewer covers the whole screen at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const [path, name] of [
      ["/", /Open photo 1/],
      ["/", /Open photo:/],
      ["/gallery", /Open photo/],
    ]) {
      await page.goto(path);
      await page.getByRole("button", { name }).first().click();
      const dialog = page.getByRole("dialog", { name: "Photo viewer" });
      await expect(dialog).toBeVisible();
      expect(await dialog.boundingBox()).toEqual({ x: 0, y: 0, width, height });
      const covered = await dialog.evaluate((el) =>
        [30, innerHeight - 30].every((y) => el.contains(document.elementFromPoint(innerWidth / 2, y)))
      );
      expect(covered, `${path} header and tab bar are underneath`).toBe(true);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
  });
}

test("visitor id works without crypto.randomUUID (phone on http)", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(crypto, "randomUUID", { value: undefined }));
  const request = page.waitForRequest((r) => r.url().includes("/blogs/feed"));
  await page.goto("/");
  expect(new URL((await request).url()).searchParams.get("visitorId")).toMatch(/^[\w-]{16,}$/);
});

test("a slow Load more does not leak into another tab", async ({ page }) => {
  let release;
  const held = new Promise((resolve) => (release = resolve));
  const item = (id, content) => ({
    _id: id,
    slug: id,
    type: "update",
    content,
    publishedAt: "2026-01-01T00:00:00.000Z",
    reactions: { counts: {}, total: 0, mine: null },
  });
  await page.route("**/api/blogs/feed?*", async (route) => {
    const query = new URL(route.request().url()).searchParams;
    let data;
    if (query.get("cursor")) {
      await held;
      data = { pinned: null, items: [item("late", "LATE ITEM")], nextCursor: null };
    } else if (query.get("type") === "article") {
      data = { pinned: null, items: [item("article", "ARTICLE TAB ITEM")], nextCursor: null };
    } else {
      data = { pinned: null, items: [item("first", "FIRST ITEM")], nextCursor: "next" };
    }
    await route.fulfill({ json: { success: true, data } });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Load more" }).click();
  await page.getByRole("button", { name: "Articles", exact: true }).click();
  await expect(page.getByText("ARTICLE TAB ITEM")).toBeVisible();
  const late = page.waitForResponse((r) => r.url().includes("cursor=next"));
  release();
  await late;
  await page.waitForTimeout(400);
  await expect(page.getByText("LATE ITEM")).toHaveCount(0);
});

test("the share image exists", async ({ request }) => {
  const res = await request.get("/og-default.png");
  expect(res.headers()["content-type"]).toBe("image/png");
});

for (const uploaded of [false, true]) {
  test(`profile photos: ${uploaded ? "an admin upload wins" : "built-in photos when none is uploaded"}`, async ({
    page,
  }) => {
    const upload = {
      public_id: "static:/images/sample/sample-1.webp",
      secure_url: "/images/sample/sample-1.webp",
    };
    await page.route("**/api/site", async (route) => {
      const response = await route.fetch();
      const body = await response.json();
      Object.assign(body.data.settings, { portrait: uploaded ? upload : null, aboutPortrait: null });
      await route.fulfill({ response, json: body });
    });
    const standing = uploaded ? upload.secure_url : "/images/profile/about.webp";
    const face = uploaded ? upload.secure_url : "/images/profile/portrait.webp";

    await page.goto("/");
    const hero = page.locator("section[aria-labelledby=hero-name] img");
    await expect(hero).toHaveAttribute("src", standing);
    await expect.poll(() => hero.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator(`article img[src="${face}"]`).first()).toBeVisible();

    await page.goto("/about");
    await expect(page.locator(`main img[src="${standing}"]`)).toBeVisible();
  });
}

test("the hero still shows name and photo when the API is down", async ({ page }) => {
  await page.route("**/api/**", (route) => route.abort());
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Abhishek Surana" })).toBeVisible();
  await expect(page.locator("section[aria-labelledby=hero-name] img")).toBeVisible();
});
