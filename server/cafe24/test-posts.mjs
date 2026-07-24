/**
 * 글 API 연동 테스트
 * node server/cafe24/test-posts.mjs
 */
import { getApiBase, loadEnv } from "./lib/env.mjs";

const env = loadEnv();
const API = getApiBase(env);
const mbId = env.TEST_MB_ID || "admin";
const password = env.TEST_MB_PASSWORD || "1234";

async function api(method, route, token, body) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
    headers["X-DN-Token"] = token;
  }
  const res = await fetch(`${API}/${route}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

const login = await api("POST", "login.php", null, { mb_id: mbId, password });
if (!login.data?.token) {
  console.error("로그인 실패:", login.status, login.data);
  process.exit(1);
}
const token = login.data.token;
console.log("✓ 로그인");

for (const [label, route] of [
  ["공지", "notice.php"],
  ["문의", "inquiry.php"],
  ["인증", "verify.php?scope=mine"],
  ["랭킹", "ranking.php?metric=distance&period=weekly"],
]) {
  const res = await api("GET", route, token);
  const count = res.data?.posts?.length ?? 0;
  console.log(
    res.data?.ok ? `✓ ${label} ${count}건` : `✗ ${label}: ${res.data?.error ?? res.status}`,
  );
}
