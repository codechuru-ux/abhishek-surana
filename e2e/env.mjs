/*
 * Settings for the local end-to-end run. Every value is set explicitly so
 * nothing falls back to the backend's real .env (no production database,
 * no real Cloudinary account).
 */
export const API_PORT = 5055;
export const WEB_PORT = 5175;
export const BACKEND_DIR = new URL("../../Abhishek-Surana-Backend-main/", import.meta.url).pathname;

export const backendEnv = {
  PORT: String(API_PORT),
  NODE_ENV: "test",
  MONGODB_URI: "mongodb://127.0.0.1:27018/personal_site_e2e",
  JWT_SECRET: "e2e-local-secret",
  JWT_EXPIRES_IN: "1d",
  COOKIE_NAME: "admin_token",
  COOKIE_MAX_AGE_DAYS: "1",
  FRONTEND_URL: `http://localhost:${WEB_PORT}`,
  CLOUDINARY_CLOUD_NAME: "e2e-cloud",
  CLOUDINARY_API_KEY: "e2e-key",
  CLOUDINARY_API_SECRET: "e2e-secret",
  ADMIN_EMAIL: "admin@example.com",
  ADMIN_PASSWORD: "local-dev-password",
  DEV_ADMIN_EMAIL: "admin@example.com",
  DEV_ADMIN_PASSWORD: "local-dev-password",
};
