/*
 * Starts the real backend for the end-to-end run, without touching its files:
 * an in-memory MongoDB (a one-node replica set, so transactions work) and test
 * settings. The backend's folder comes from E2E_BACKEND_DIR.
 *
 *   E2E_BACKEND_DIR=../backend node e2e/backend.mjs
 *
 * Cloudinary, two modes:
 * - stub (default): the backend's Cloudinary transport is replaced, so no
 *   account is contacted. Uploads return a fake asset whose URL the test's
 *   browser answers with a local sample. A small control server on
 *   CONTROL_PORT can make the next uploads fail, to test failure handling.
 * - live (E2E_CLOUDINARY=live): real uploads with the Cloudinary credentials in
 *   the backend's .env (only the three CLOUDINARY_* values are read), into the
 *   folder "personal-site-e2e". The database is still the in-memory one; the
 *   last test deletes everything it created, which deletes the images too.
 */
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ADMIN, API_PORT, BACKEND_DIR, CONTROL_PORT, LIVE_CLOUDINARY, WEB_PORT } from "./env.mjs";

if (!BACKEND_DIR) {
  console.error("Set E2E_BACKEND_DIR to the backend's folder to run the end-to-end tests.");
  process.exit(1);
}

const fromBackend = createRequire(path.join(BACKEND_DIR, "package.json"));
const load = (file) => import(pathToFileURL(path.join(BACKEND_DIR, file)).href);
const loadPackage = (name) => import(pathToFileURL(fromBackend.resolve(name)).href);

const { MongoMemoryReplSet } = await loadPackage("mongodb-memory-server");
const mongo = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: "wiredTiger" } });

let cloudinaryEnv = {
  CLOUDINARY_CLOUD_NAME: "e2e-cloud",
  CLOUDINARY_API_KEY: "123456789012345",
  CLOUDINARY_API_SECRET: "e2e-local-secret-value",
  CLOUDINARY_FOLDER: "personal-site",
};
if (LIVE_CLOUDINARY) {
  const dotenv = (await loadPackage("dotenv")).default;
  const file = dotenv.parse(fs.readFileSync(path.join(BACKEND_DIR, ".env")));
  cloudinaryEnv = {
    CLOUDINARY_CLOUD_NAME: file.CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY: file.CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET: file.CLOUDINARY_API_SECRET,
    CLOUDINARY_FOLDER: "personal-site-e2e",
  };
}

Object.assign(process.env, {
  NODE_ENV: "test",
  PORT: String(API_PORT),
  MONGODB_URI: mongo.getUri(),
  SESSION_SECRET: "e2e-local-session-secret-value",
  FRONTEND_URL: `http://localhost:${WEB_PORT}`,
  ...cloudinaryEnv,
});

if (!LIVE_CLOUDINARY) {
  /* Replaces the backend's single Cloudinary entry point (src/services/cloudinaryTransport.js). */
  const { cloudinaryTransport } = await load("src/services/cloudinaryTransport.js");
  let counter = 0;
  let failNext = 0;
  cloudinaryTransport.upload = async (buffer, { folder }) => {
    await new Promise((resolve) => setTimeout(resolve, 150));
    if (failNext > 0) {
      failNext--;
      throw Object.assign(new Error("e2e: simulated storage failure"), {
        http_code: 500,
        name: "CloudinaryError",
      });
    }
    const publicId = `${folder}/e2e-${++counter}`;
    return {
      public_id: publicId,
      secure_url: `https://res.cloudinary.com/e2e-cloud/image/upload/v1/${publicId}.webp`,
      width: 1200,
      height: 800,
      format: "webp",
      bytes: buffer.length,
      created_at: new Date().toISOString(),
    };
  };
  cloudinaryTransport.destroy = async () => ({ result: "ok" });

  /* POST /fail-uploads?count=n makes the next n uploads fail like a Cloudinary outage. */
  http
    .createServer((req, res) => {
      const url = new URL(req.url, "http://localhost");
      if (req.method === "POST" && url.pathname === "/fail-uploads") {
        failNext = Number(url.searchParams.get("count") || 1);
        res.end("ok");
      } else {
        res.statusCode = 404;
        res.end();
      }
    })
    .listen(CONTROL_PORT, "127.0.0.1");
}

const mongoose = (await loadPackage("mongoose")).default;
await mongoose.connect(mongo.getUri());
await load("src/models/index.js");
const { ensureIndexes } = await load("src/config/db.js");
await ensureIndexes();

const { Admin } = await load("src/models/Admin.js");
await Admin.create({ name: "E2E Admin", email: ADMIN.email, password: ADMIN.password });

const app = (await load("src/app.js")).default;
const server = app.listen(API_PORT, () =>
  console.log(
    `e2e API on http://localhost:${API_PORT}/api (Cloudinary: ${LIVE_CLOUDINARY ? "live" : "stub"})`
  )
);

const stop = async () => {
  server.close();
  await mongoose.disconnect();
  await mongo.stop();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
