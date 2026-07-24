/**
 * Cafe24 API 자동 동기화 (업로드 → 공지 시드 → 연동 확인)
 * npm run dev 실행 시 predev 훅으로 자동 호출됩니다.
 *
 * node server/cafe24/sync.mjs [--quiet] [--force] [--no-upload] [--no-seed]
 */
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import {
  apiDir,
  envPath,
  getApiBase,
  hasFtpConfig,
  loadEnv,
  root,
} from "./lib/env.mjs";

const args = new Set(process.argv.slice(2));
const quiet = args.has("--quiet");
const force = args.has("--force");
const skipUpload = args.has("--no-upload");
const skipSeed = args.has("--no-seed");

const cacheFile = path.join(root, ".api-sync-cache.json");

function log(...messages) {
  if (!quiet) console.log(messages.join(" "));
}

function warn(...messages) {
  console.warn(messages.join(" "));
}

function hashApiDir() {
  const hash = crypto.createHash("sha256");
  for (const name of fs.readdirSync(apiDir).sort()) {
    const full = path.join(apiDir, name);
    if (!fs.statSync(full).isFile()) continue;
    if (!name.endsWith(".php") && name !== ".htaccess") continue;
    hash.update(name);
    hash.update(fs.readFileSync(full));
  }
  return hash.digest("hex");
}

function readCache() {
  try {
    return JSON.parse(fs.readFileSync(cacheFile, "utf8"));
  } catch {
    return {};
  }
}

function writeCache(data) {
  fs.writeFileSync(cacheFile, JSON.stringify(data, null, 2));
}

function uploadFile(env, local, name) {
  const host = env.FTP_HOST;
  const user = env.FTP_USER;
  const pass = env.FTP_PASSWORD;
  const remoteDir = (env.GNUBOARD_API_PATH || "/bbs/api").replace(/^\/+/, "");
  const remotePath = `${remoteDir}/${name}`;
  const ftpUrl = `ftp://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}/${remotePath}`;
  const res = spawnSync(
    "curl.exe",
    ["--ftp-create-dirs", "-sS", "-T", local, ftpUrl],
    { encoding: "utf8" },
  );
  return res.status === 0;
}

async function uploadAll(env) {
  const files = fs
    .readdirSync(apiDir)
    .filter((name) => {
      const full = path.join(apiDir, name);
      return (
        fs.statSync(full).isFile() &&
        (name.endsWith(".php") || name === ".htaccess")
      );
    });

  let failed = 0;
  for (const name of files) {
    const local = path.join(apiDir, name);
    if (!uploadFile(env, local, name)) {
      warn(`업로드 실패: ${name}`);
      failed++;
    } else {
      log(`  ↑ ${name}`);
    }
  }
  return failed === 0;
}

async function apiCall(apiBase, method, route, token, body) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
    headers["X-DN-Token"] = token;
  }
  const res = await fetch(`${apiBase}/${route}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function login(env, apiBase) {
  const mbId = env.TEST_MB_ID || "admin";
  const password = env.TEST_MB_PASSWORD || "1234";
  const res = await apiCall(apiBase, "POST", "login.php", null, {
    mb_id: mbId,
    password,
  });
  return res.data?.token ?? null;
}

async function ensureNotice(apiBase, token) {
  const list = await apiCall(apiBase, "GET", "notice.php", token);
  if (!list.data?.ok) {
    return { ok: false, error: list.data?.error ?? list.status };
  }
  if ((list.data.posts?.length ?? 0) > 0) {
    return { ok: true, seeded: false, count: list.data.posts.length };
  }

  const seed = await fetch(`${apiBase}/seed_notice.php`);
  const seedData = await seed.json().catch(() => ({}));
  if (!seedData?.ok) {
    return { ok: false, error: seedData?.error ?? seed.status };
  }

  const again = await apiCall(apiBase, "GET", "notice.php", token);
  return {
    ok: Boolean(again.data?.ok),
    seeded: true,
    count: again.data?.posts?.length ?? 0,
  };
}

async function verifyEndpoints(apiBase, token) {
  const checks = [
    ["공지", apiCall(apiBase, "GET", "notice.php", token)],
    ["문의", apiCall(apiBase, "GET", "inquiry.php", token)],
    ["인증", apiCall(apiBase, "GET", "verify.php?scope=mine", token)],
    ["랭킹", apiCall(apiBase, "GET", "ranking.php?metric=distance&period=weekly", token)],
  ];
  const results = {};
  for (const [name, promise] of checks) {
    const res = await promise;
    results[name] = Boolean(res.data?.ok);
  }
  return results;
}

async function main() {
  if (!fs.existsSync(envPath)) {
    log("⚠ .env.local 없음 — API 동기화 건너뜀");
    return;
  }

  const env = loadEnv();
  const apiBase = getApiBase(env);

  if (!apiBase) {
    log("⚠ NEXT_PUBLIC_API_URL 없음 — API 동기화 건너뜀");
    return;
  }

  log("🔗 Cafe24 API 동기화");

  if (!skipUpload && hasFtpConfig(env)) {
    const hash = hashApiDir();
    const cache = readCache();

    if (!force && cache.hash === hash) {
      log("  API 파일 변경 없음 — 업로드 생략");
    } else {
      log("  PHP 업로드 중...");
      const uploaded = await uploadAll(env);
      if (uploaded) {
        writeCache({ hash, syncedAt: new Date().toISOString() });
        log("  ✓ 업로드 완료");
      } else {
        warn("  ⚠ 일부 파일 업로드 실패 (기존 서버 파일 사용)");
      }
    }
  } else if (!hasFtpConfig(env)) {
    log("  FTP 설정 없음 — 업로드 생략");
  }

  const token = await login(env, apiBase);
  if (!token) {
    warn("  ⚠ 로그인 확인 실패 — dev 서버는 계속 실행됩니다");
    return;
  }

  if (!skipSeed) {
    const notice = await ensureNotice(apiBase, token);
    if (notice.ok) {
      log(
        notice.seeded
          ? `  ✓ 테스트 공지 생성 (${notice.count}건)`
          : `  ✓ 공지 ${notice.count}건`,
      );
    } else {
      warn(`  ⚠ 공지 확인 실패: ${notice.error}`);
    }
  }

  const endpoints = await verifyEndpoints(apiBase, token);
  const failed = Object.entries(endpoints).filter(([, ok]) => !ok);
  if (failed.length === 0) {
    log("  ✓ 공지·문의·인증·랭킹 API 연동 OK");
  } else {
    warn(`  ⚠ 연동 실패: ${failed.map(([n]) => n).join(", ")}`);
  }

  if (!quiet) {
    console.log("\n로컬: http://localhost:3000");
  }
}

main().catch((err) => {
  warn(`동기화 오류: ${err.message}`);
});
