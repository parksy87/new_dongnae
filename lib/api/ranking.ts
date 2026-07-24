import { apiGet, apiPost } from "@/lib/api/client";
import type { RankingEntry, RankingMetric, RankingPeriod } from "@/types";

const TOKEN_KEY = "dhb_ui_token";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

interface RankingResponse {
  ok: true;
  entries: RankingEntry[];
}

export async function fetchRanking(
  metric: RankingMetric,
  period: RankingPeriod,
): Promise<RankingEntry[]> {
  const token = getToken();
  const data = await apiGet<RankingResponse>(
    `ranking.php?metric=${metric}&period=${period}`,
    token,
  );
  return data.entries;
}
