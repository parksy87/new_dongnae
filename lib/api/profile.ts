import { apiPost } from "@/lib/api/client";
import type { User } from "@/types";

const TOKEN_KEY = "dhb_ui_token";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

interface ProfileResponse {
  ok: true;
  user: User;
}

export async function updateProfile(data: {
  nickname: string;
  profileImage: string;
}): Promise<User> {
  const token = getToken();
  const res = await apiPost<ProfileResponse>(
    "profile.php",
    { action: "update", ...data },
    token,
  );
  return res.user;
}
