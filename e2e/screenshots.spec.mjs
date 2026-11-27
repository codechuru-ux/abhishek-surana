import { test, expect, adminToken } from "./fixtures.mjs";

const PUBLIC = [
  ["home", "/"],
  ["about", "/about"],
  ["postings", "/postings"],
  ["posting-rich", "/postings/sample-district"],
  ["posting-sparse", "/postings/sample-town"],
  ["initiative", "/postings/sample-district/initiatives/sample-initiative-one"],
  ["writings", "/writings"],
  ["article", "/writings/sample-article"],
  ["update-hindi", "/writings/sample-update-hindi"],
  ["gallery", "/gallery"],
  ["not-found", "/missing-page"],
];

const ADMIN = [
  ["admin-dashboard", "/admin"],
  ["admin-composer", "/admin/posts/new?type=update"],
  ["admin-article", "/admin/posts/new?type=article"],
  ["admin-postings", "/admin/postings"],
  ["admin-settings", "/admin/settings"],
];

for (const width of [360, 768, 1440]) {
  test(`public pages at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const [name, path] of PUBLIC) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${name} has no horizontal scroll`).toBeLessThanOrEqual(0);
      const broken = await page.evaluate(() =>
        [...document.images]
          .filter((img) => img.complete && img.naturalWidth === 0 && img.loading !== "lazy")
          .map((img) => img.src)
      );
      expect(broken, `${name} has no broken images`).toEqual([]);
      await page.screenshot({ path: `screenshots/${width}/${name}.png`, fullPage: true });
    }
  });

  test(`admin screens at ${width}px`, async ({ page, request }) => {
    const token = await adminToken(request);
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/admin/login");
    await page.evaluate((t) => localStorage.setItem("adminToken", t), token);
    const postings = await (
      await request.get("http://localhost:5055/api/admin/postings", {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).json();
    const rich = postings.data.find((p) => p.slug === "sample-district");
    for (const [name, path] of [
      ...ADMIN,
      ["admin-posting-basics", `/admin/postings/${rich._id}`],
      ["admin-posting-photos", `/admin/postings/${rich._id}?tab=photos`],
      ["admin-posting-layout", `/admin/postings/${rich._id}?tab=layout`],
    ]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${name} has no horizontal scroll`).toBeLessThanOrEqual(0);
      await page.screenshot({ path: `screenshots/${width}/${name}.png`, fullPage: true });
    }
  });
}
