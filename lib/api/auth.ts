import { apiGet, apiPost } from "@/lib/api/client";
import type { User } from "@/types";

interface LoginResponse {
  ok: true;
  user: User;
  token: string;
}

interface MeResponse {
  ok: true;
  user: User;
}

export async function loginWithGnuboard(
  id: string,
  password: string,
): Promise<{ user: User; token: string }> {
  const data = await apiPost<LoginResponse>("login.php", {
    mb_id: id,
    password,
  });

  return { user: data.user, token: data.token };
}

export async function fetchCurrentUser(token: string): Promise<User> {
  const data = await apiGet<MeResponse>("me.php", token);
  return data.user;
}
