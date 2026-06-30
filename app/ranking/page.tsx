"use client";

import { useState, useMemo } from "react";
import AuthGuard from "@/components/layout/AuthGuard";
import Header from "@/components/layout/Header";
import Tabs from "@/components/ui/Tabs";
import Card from "@/components/ui/Card";
import RankingList from "@/components/ranking/RankingList";
import { useAuthStore } from "@/stores/authStore";
import { MOCK_RANKING } from "@/lib/mockData";
import { formatDistance } from "@/lib/utils";
import { RankingMetric, RankingPeriod } from "@/types";

const metricTabs = [
  { key: "distance", label: "거리" },
  { key: "attendance", label: "출석" },
];

const periodTabs = [
  { key: "weekly", label: "주간" },
  { key: "monthly", label: "월간" },
];

export default function RankingPage() {
  const { user } = useAuthStore();
  const [metric, setMetric] = useState<RankingMetric>("distance");
  const [period, setPeriod] = useState<RankingPeriod>("weekly");

  const ranking = useMemo(() => {
    const sorted = [...MOCK_RANKING].sort((a, b) => {
      if (metric === "attendance") {
        return b.attendanceCount - a.attendanceCount;
      }
      return b.totalDistance - a.totalDistance;
    });
    return sorted.map((entry, i) => ({ ...entry, rank: i + 1 }));
  }, [metric]);

  const myEntry = ranking.find((e) => e.userId === user?.uid);

  return (
    <AuthGuard>
      <div className="page-container">
        <Header title="랭킹" />

        <Tabs
          items={metricTabs}
          activeKey={metric}
          onChange={(key) => setMetric(key as RankingMetric)}
          className="mb-4"
        />

        <Tabs
          items={periodTabs}
          activeKey={period}
          onChange={(key) => setPeriod(key as RankingPeriod)}
          className="mb-6"
        />

        {myEntry && (
          <Card className="mb-4 bg-primary/10 border border-primary/30">
            <p className="text-sm text-gray-500 mb-1">내 순위</p>
            <p className="text-xl font-bold text-secondary">
              {myEntry.rank}위 ·{" "}
              {metric === "attendance"
                ? `${myEntry.attendanceCount}회`
                : formatDistance(myEntry.totalDistance)}
            </p>
          </Card>
        )}

        <RankingList
          entries={ranking}
          currentUserId={user?.uid}
          metric={metric}
        />

        <p className="text-xs text-gray-400 text-center mt-6">
          {period === "weekly" ? "주간" : "월간"} · UI 목업 데이터
        </p>
      </div>
    </AuthGuard>
  );
}
