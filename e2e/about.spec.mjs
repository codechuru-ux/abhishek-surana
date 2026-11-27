import { test, expect } from "@playwright/test";

test("About tells the journey as stacking cards and the line reaches Churu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/about");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Abhishek Surana/);
  await expect(page.locator(".about-chapter")).toHaveCount(7);
  await expect(page.getByRole("heading", { name: "All India Rank 10" })).toBeAttached();

  // Scroll to the third card: the first one stays stuck near the top, covered and sunk back.
  const third = page.locator(".about-chapter").nth(2);
  await third.evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
  await page.waitForTimeout(300);
  const first = page.locator(".about-chapter").first();
  const top = (await first.boundingBox()).y;
  expect(top).toBeGreaterThan(60);
  expect(top).toBeLessThan(120);
  expect(Number(await first.evaluate((el) => el.style.getPropertyValue("--cover")))).toBeGreaterThan(0.5);

  // The metro line fills up to the current posting.
  await page
    .locator(".about-metro")
    .evaluate((el) => el.scrollIntoView({ block: "end", behavior: "instant" }));
  await page.mouse.wheel(0, 400);
  await expect(page.locator("[data-stop]").last()).toHaveClass(/is-active/);
  await expect(page.locator("[data-stop].is-reached")).toHaveCount(6);
});

test("About hides nothing when motion is reduced", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about");
  await expect(page.locator(".about-chapter").first()).toBeVisible();
  const hidden = await page
    .locator(".about-reveal")
    .evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== "1").length);
  expect(hidden).toBe(0);
});

test("About has no sideways scroll on small screens", async ({ page }) => {
  for (const width of [320, 360, 768]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/about");
    await expect(page.locator(".about-chapter").first()).toBeAttached();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(
      0
    );
  }
});

test("About works when the API is down", async ({ page }) => {
  await page.route("**/api/**", (route) => route.abort());
  await page.goto("/about");
  await expect(page.locator(".about-chapter")).toHaveCount(7);
});

test("About line reaches Churu after jumping straight past it", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/about");
  await expect(page.locator(".about-chapter")).toHaveCount(7);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator("[data-stop]").last()).toHaveClass(/is-active/);
});

test("About shows awards, counts up and keeps working before the API answers", async ({ page }) => {
  await page.goto("/about");
  const awards = page.getByRole("region", { name: "Awards & honours" });
  await awards.scrollIntoViewIfNeeded();
  await expect(awards.getByRole("heading", { level: 3 }).first()).toBeVisible();
  await expect(awards.getByText("National Voters’ Day Award")).toBeVisible();

  const glance = page.getByRole("list", { name: "At a glance" });
  await glance.scrollIntoViewIfNeeded();
  await expect(glance.locator("[aria-hidden=true]", { hasText: "AIR 10" })).toBeVisible({ timeout: 5000 });
  await expect(glance.locator("[aria-hidden=true]", { hasText: "2018" })).toBeVisible();
});

test("a returning visitor sees the page at once while the API is still waking up", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator(".about")).toBeVisible();
  // Second visit: the API hangs, the cached site data is used straight away.
  await page.route("**/api/site", () => {});
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 4000 });
  await expect(page.locator(".about")).toContainText("District Collector");
});
