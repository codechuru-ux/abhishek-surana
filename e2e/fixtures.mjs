import { test as base, expect } from "@playwright/test";
import fs from "node:fs";
import { ADMIN, API_PORT, CONTROL_PORT, LIVE_CLOUDINARY } from "./env.mjs";

export const SAMPLE = "e2e/files/sample-1.webp";
const IMAGE = fs.readFileSync(new URL("./files/sample-2.webp", import.meta.url));

export const API = `http://localhost:${API_PORT}/api`;

/*
 * Every page fails its test on a console error. With the stubbed backend
 * (e2e/backend.mjs), Cloudinary is never contacted and image requests to
 * res.cloudinary.com get a local sample; with E2E_CLOUDINARY=live the real
 * images load from Cloudinary.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on(
      "console",
      (msg) =>
        msg.type() === "error" && !/Failed to load resource/.test(msg.text()) && errors.push(msg.text())
    );
    if (!LIVE_CLOUDINARY)
      await page.route(/https:\/\/res\.cloudinary\.com\/.*/, (route) =>
        route.fulfill({ body: IMAGE, contentType: "image/webp" })
      );
    await use(page);
    expect(errors, "no console errors").toEqual([]);
  },
});

/* Signs an API request context in; the returned headers carry the CSRF token. */
export async function adminHeaders(request, password = ADMIN.password) {
  const res = await request.post(`${API}/admin/login`, { data: { email: ADMIN.email, password } });
  expect(res.ok(), "admin API sign-in").toBe(true);
  return { "X-CSRF-Token": (await res.json()).data.csrfToken };
}

export async function loginUi(page, password = ADMIN.password) {
  await page.goto("/admin");
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin\/dashboard$/);
  await expect(page.getByRole("heading", { name: /^Welcome/ })).toBeVisible();
}

/* Stubbed backend only: the next `count` uploads fail as if Cloudinary were down. */
export async function failUploads(request, count = 1) {
  const res = await request.post(`http://127.0.0.1:${CONTROL_PORT}/fail-uploads?count=${count}`);
  expect(res.ok(), "upload failure switch").toBe(true);
}

/* The image is loaded from the Cloudinary address the API saved, and has really been decoded. */
export async function expectCloudinaryImage(img, publicId) {
  await img.scrollIntoViewIfNeeded();
  const src = await img.getAttribute("src");
  expect(src.startsWith("https://res.cloudinary.com/"), `${src} is a Cloudinary address`).toBe(true);
  expect(src, "the image the API saved").toContain(publicId);
  await expect
    .poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0), {
      timeout: 15000,
      message: "image decoded",
    })
    .toBe(true);
}

/* Waits until a freshly opened page has loaded its data, before typing into it. */
export const settle = (page) => page.waitForLoadState("networkidle");

/* No horizontal scrolling on the page. */
export async function noSidewaysScroll(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, `${label}: no horizontal scroll`).toBeLessThanOrEqual(0);
}

export { expect, LIVE_CLOUDINARY };

/* The chosen file's preview: a temporary blob: address that has really been decoded. Returns it. */
export async function expectPreview(page) {
  const img = page.getByRole("img", { name: "Preview of the chosen image" });
  await expect(img).toBeVisible();
  const src = await img.getAttribute("src");
  expect(src.startsWith("blob:"), `${src} is a local preview`).toBe(true);
  await expect
    .poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0), { message: "preview decoded" })
    .toBe(true);
  return src;
}

/* Whether a blob: address still works (it must be revoked once its preview is gone). */
export const blobAlive = (page, url) =>
  page.evaluate(async (u) => {
    try {
      await fetch(u);
      return true;
    } catch {
      return false;
    }
  }, url);

/* On an edit page: the saved image, from the address the API returned, decoded. */
export async function expectCurrentImage(page, publicId) {
  await expectCloudinaryImage(page.getByRole("img", { name: "The current image" }), publicId);
}
