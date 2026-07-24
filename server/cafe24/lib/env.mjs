import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const root = path.resolve(__dirname, "../../..");
export const envPath = path.join(root, ".env.local");
export const apiDir = path.resolve(__dirname, "../api");

export function loadEnv(file = envPath) {
  const env = {};
  if (!fs.existsSync(file)) return env;
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
  return env;
}

export function getApiBase(env = loadEnv()) {
  return (env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
}

export function hasFtpConfig(env = loadEnv()) {
  return Boolean(env.FTP_HOST && env.FTP_USER && env.FTP_PASSWORD);
}
