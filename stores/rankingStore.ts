import { create } from "zustand";
import type { RankingEntry, RankingMetric, RankingPeriod } from "@/types";
import { fetchRanking } from "@/lib/api/ranking";

interface RankingState {
  entries: RankingEntry[];
  metric: RankingMetric;
  period: RankingPeriod;
  isLoading: boolean;
  load: (metric: RankingMetric, period: RankingPeriod) => Promise<void>;
}

export const useRankingStore = create<RankingState>((set) => ({
  entries: [],
  metric: "distance",
  period: "weekly",
  isLoading: false,

  load: async (metric, period) => {
    set({ isLoading: true, metric, period });
    try {
      const entries = await fetchRanking(metric, period);
      set({ entries, isLoading: false });
    } catch {
      set({ entries: [], isLoading: false });
    }
  },
}));
