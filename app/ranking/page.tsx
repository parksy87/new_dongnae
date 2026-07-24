"use client";

import { useState, useEffect } from "react";
import AuthGuard from "@/components/layout/AuthGuard";
import Header from "@/components/layout/Header";
import Tabs from "@/components/ui/Tabs";
import Card from "@/components/ui/Card";
import RankingList from "@/components/ranking/RankingList";
import { useAuthStore } from "@/stores/authStore";
import { useRankingStore } from "@/stores/rankingStore";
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
  const { entries, isLoading, load } = useRankingStore();
  const [metric, setMetric] = useState<RankingMetric>("distance");
  const [period, setPeriod] = useState<RankingPeriod>("weekly");

  useEffect(() => {
    void load(metric, period);
  }, [metric, period, load]);

  const myEntry = entries.find((e) => e.userId === user?.uid);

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

        {isLoading ? (
          <p className="text-sm text-gray-400 text-center py-8">불러오는 중...</p>
        ) : (
          <RankingList
            entries={entries}
            currentUserId={user?.uid}
            metric={metric}
          />
        )}

        <p className="text-xs text-gray-400 text-center mt-6">
          {period === "weekly" ? "주간" : "월간"} · 승인된 인증 기준
        </p>
      </div>
    </AuthGuard>
  );
}
