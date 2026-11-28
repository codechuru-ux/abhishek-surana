/*
 * Settings for the local end-to-end run. The backend runs from e2e/backend.mjs
 * with an in-memory database, so no real database is used. Point
 * E2E_BACKEND_DIR at the backend's folder. Cloudinary is stubbed unless
 * E2E_CLOUDINARY=live (real uploads with the backend's .env credentials).
 */
import path from "node:path";

export const API_PORT = 5055;
export const WEB_PORT = 5175;
/* The stubbed backend's test switch (makes uploads fail on request). */
export const CONTROL_PORT = 5056;
export const LIVE_CLOUDINARY = process.env.E2E_CLOUDINARY === "live";
export const BACKEND_DIR = process.env.E2E_BACKEND_DIR ? path.resolve(process.env.E2E_BACKEND_DIR) : "";

/* The test-only admin the launcher creates in the in-memory database. */
export const ADMIN = { email: "admin@example.com", password: "Local-e2e-pass1!" };
