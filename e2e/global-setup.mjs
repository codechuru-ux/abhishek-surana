import { execFileSync } from "node:child_process";
import { BACKEND_DIR, backendEnv } from "./env.mjs";

/* Fresh local sample data before every run. */
export default function globalSetup() {
  execFileSync("node", ["src/seed/seedDev.js"], {
    cwd: BACKEND_DIR,
    env: { ...process.env, ...backendEnv },
    stdio: "inherit",
  });
}
