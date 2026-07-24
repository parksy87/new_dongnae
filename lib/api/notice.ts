import { apiGet } from "@/lib/api/client";
import type { Announcement } from "@/types";

const TOKEN_KEY = "dhb_ui_token";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

interface ListResponse {
  ok: true;
  posts: Announcement[];
}

interface PostResponse {
  ok: true;
  post: Announcement;
}

export async function fetchAnnouncements(): Promise<Announcement[]> {
  const token = getToken();
  const data = await apiGet<ListResponse>("notice.php", token);
  return data.posts;
}

export async function fetchAnnouncement(id: string): Promise<Announcement> {
  const token = getToken();
  const data = await apiGet<PostResponse>(`notice.php?id=${id}`, token);
  return data.post;
}
