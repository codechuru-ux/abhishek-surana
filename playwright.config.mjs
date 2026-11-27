import { defineConfig } from "@playwright/test";
import { API_PORT, WEB_PORT, BACKEND_DIR, backendEnv } from "./e2e/env.mjs";

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.mjs",
  workers: 1,
  timeout: 60000,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${WEB_PORT}`, trace: "retain-on-failure" },
  webServer: [
    {
      command: "node src/server.js",
      cwd: BACKEND_DIR,
      env: backendEnv,
      url: `http://localhost:${API_PORT}/api/health`,
      reuseExistingServer: false,
    },
    {
      command: `npx vite --port ${WEB_PORT} --strictPort`,
      env: { VITE_API_URL: `http://localhost:${API_PORT}/api`, VITE_SITE_URL: `http://localhost:${WEB_PORT}` },
      url: `http://localhost:${WEB_PORT}`,
      reuseExistingServer: false,
    },
  ],
});
