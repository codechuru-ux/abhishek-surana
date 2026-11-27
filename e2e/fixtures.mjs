import { test as base, expect } from "@playwright/test";
import fs from "node:fs";
import { API_PORT } from "./env.mjs";

const SAMPLE = fs.readFileSync(new URL("../public/images/sample/sample-2.webp", import.meta.url));
let counter = 0;

export const API = `http://localhost:${API_PORT}/api`;

/*
 * Cloudinary and YouTube never receive a request: uploads return a fake
 * asset in the test cloud and every image request gets a local sample.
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

    await page.route("https://api.cloudinary.com/**", async (route) => {
      const type = route.request().url().split("/").at(-2);
      const id = `personal-site/e2e/file-${++counter}`;
      const ext = type === "raw" ? "pdf" : type === "video" ? "mp4" : "webp";
      await route.fulfill({
        json: {
          public_id: id,
          secure_url: `https://res.cloudinary.com/e2e-cloud/${type}/upload/v1/${id}.${ext}`,
          width: 1200,
          height: 800,
          format: ext,
          resource_type: type,
          bytes: 20480,
        },
      });
    });
    await page.route(/https:\/\/(res\.cloudinary\.com|i\.ytimg\.com)\/.*/, (route) =>
      route.fulfill({ body: SAMPLE, contentType: "image/webp" })
    );

    await use(page);
    expect(errors, "no console errors").toEqual([]);
  },
});

export async function adminToken(request) {
  const res = await request.post(`${API}/auth/login`, {
    data: { email: "admin@example.com", password: "local-dev-password" },
  });
  return (await res.json()).data.token;
}

export async function loginUi(page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@example.com");
  await page.getByLabel("Password").fill("local-dev-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
}

export { expect };
