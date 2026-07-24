import { apiGet, apiPost } from "@/lib/api/client";
import type { VerificationFormData, VerificationPost } from "@/types";

const TOKEN_KEY = "dhb_ui_token";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

interface ListResponse {
  ok: true;
  posts: VerificationPost[];
}

interface PostResponse {
  ok: true;
  post: VerificationPost;
}

export async function fetchVerificationPosts(
  scope: "mine" | "pending" | "all",
): Promise<VerificationPost[]> {
  const token = getToken();
  const data = await apiGet<ListResponse>(`verify.php?scope=${scope}`, token);
  return data.posts;
}

export async function fetchVerificationPost(
  id: string,
): Promise<VerificationPost> {
  const token = getToken();
  const data = await apiGet<PostResponse>(`verify.php?id=${id}`, token);
  return data.post;
}

export async function createVerificationPost(
  data: VerificationFormData,
): Promise<VerificationPost> {
  const token = getToken();
  const res = await apiPost<PostResponse>(
    "verify.php",
    { action: "create", ...data },
    token,
  );
  return res.post;
}

export async function updateVerificationPost(
  id: string,
  data: VerificationFormData,
): Promise<VerificationPost> {
  const token = getToken();
  const res = await apiPost<PostResponse>(
    "verify.php",
    { action: "update", id, ...data },
    token,
  );
  return res.post;
}

export async function approveVerificationPost(
  id: string,
): Promise<VerificationPost> {
  const token = getToken();
  const res = await apiPost<PostResponse>(
    "verify.php",
    { action: "approve", id },
    token,
  );
  return res.post;
}

export async function rejectVerificationPost(
  id: string,
  reason?: string,
): Promise<VerificationPost> {
  const token = getToken();
  const res = await apiPost<PostResponse>(
    "verify.php",
    { action: "reject", id, reason },
    token,
  );
  return res.post;
}
