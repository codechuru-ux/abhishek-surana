import { defineConfig } from "@playwright/test";
import { API_PORT, WEB_PORT } from "./e2e/env.mjs";

/* Needs E2E_BACKEND_DIR (the backend's folder); see e2e/backend.mjs. */
export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  timeout: 60000,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    trace: "retain-on-failure",
    // Optional: an already installed Chrome/Chromium instead of Playwright's download.
    launchOptions: process.env.E2E_CHROME ? { executablePath: process.env.E2E_CHROME } : {},
  },
  webServer: [
    {
      command: "node e2e/backend.mjs",
      url: `http://localhost:${API_PORT}/api/health`,
      timeout: 120000,
      reuseExistingServer: false,
    },
    {
      // A production build, served locally. E2E_DEV=1 uses the development server
      // instead (React StrictMode's double effects), as `npm run dev` does.
      command: process.env.E2E_DEV
        ? `npx vite --port ${WEB_PORT} --strictPort`
        : `npx vite build --outDir e2e/.dist --emptyOutDir && npx vite preview --outDir e2e/.dist --port ${WEB_PORT} --strictPort`,
      timeout: 120000,
      env: {
        VITE_API_URL_OVERRIDE: `http://localhost:${API_PORT}/api`,
        VITE_SITE_URL: `http://localhost:${WEB_PORT}`,
      },
      url: `http://localhost:${WEB_PORT}`,
      reuseExistingServer: false,
    },
  ],
});
