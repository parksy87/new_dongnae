const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function getApiBaseUrl(): string {
  return API_BASE;
}

export async function apiPost<T>(
  path: string,
  body: unknown,
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
    headers["X-DN-Token"] = token;
  }

  const res = await fetch(`${API_BASE}/${path.replace(/^\//, "")}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
  };

  if (!res.ok || data.ok === false) {
    throw new ApiError(data.error ?? "요청에 실패했습니다.", res.status);
  }

  return data as T;
}

export async function apiGet<T>(path: string, token?: string | null): Promise<T> {
  const headers: Record<string, string> = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
    headers["X-DN-Token"] = token;
  }

  const res = await fetch(`${API_BASE}/${path.replace(/^\//, "")}`, {
    method: "GET",
    headers,
    cache: "no-store",
  });

  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
  };

  if (!res.ok || data.ok === false) {
    throw new ApiError(data.error ?? "요청에 실패했습니다.", res.status);
  }

  return data as T;
}
