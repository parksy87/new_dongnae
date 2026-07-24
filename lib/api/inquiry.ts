import { apiGet, apiPost } from "@/lib/api/client";
import type { Inquiry, InquiryCategory } from "@/types";

const TOKEN_KEY = "dhb_ui_token";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

interface ListResponse {
  ok: true;
  posts: Inquiry[];
}

interface PostResponse {
  ok: true;
  post: Inquiry;
}

export async function fetchInquiries(): Promise<Inquiry[]> {
  const token = getToken();
  const data = await apiGet<ListResponse>("inquiry.php", token);
  return data.posts;
}

export async function fetchInquiry(id: string): Promise<Inquiry> {
  const token = getToken();
  const data = await apiGet<PostResponse>(`inquiry.php?id=${id}`, token);
  return data.post;
}

export async function createInquiry(data: {
  category: InquiryCategory;
  title: string;
  content: string;
  email: string;
}): Promise<Inquiry> {
  const token = getToken();
  const res = await apiPost<PostResponse>(
    "inquiry.php",
    { action: "create", ...data },
    token,
  );
  return res.post;
}

export async function deleteInquiry(id: string): Promise<void> {
  const token = getToken();
  await apiPost<{ ok: true }>("inquiry.php", { action: "delete", id }, token);
}
