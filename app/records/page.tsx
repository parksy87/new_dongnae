"use client";

import { useState, useMemo, useEffect } from "react";
import AuthGuard from "@/components/layout/AuthGuard";
import Header from "@/components/layout/Header";
import Tabs from "@/components/ui/Tabs";
import Card from "@/components/ui/Card";
import AttendanceCalendar from "@/components/records/AttendanceCalendar";
import RecordList from "@/components/records/RecordList";
import { useAuthStore } from "@/stores/authStore";
import { useVerificationStore } from "@/stores/verificationStore";
import {
  getApprovedPosts,
  getAttendanceFromPosts,
} from "@/lib/stats";
import {
  formatDistance,
  formatDuration,
  calcDurationSeconds,
  getWeekStart,
  getMonthStart,
  getYearStart,
} from "@/lib/utils";

const periodTabs = [
  { key: "weekly", label: "주간" },
  { key: "monthly", label: "월간" },
  { key: "yearly", label: "연간" },
];

export default function RecordsPage() {
  const { user } = useAuthStore();
  const { hydrate, posts } = useVerificationStore();
  const [period, setPeriod] = useState("weekly");

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const approvedPosts = useMemo(
    () =>
      user
        ? getApprovedPosts(posts.filter((p) => p.userId === user.uid))
        : [],
    [posts, user?.uid],
  );

  const allPosts = useMemo(
    () =>
      user
        ? posts
            .filter((p) => p.userId === user.uid)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        : [],
    [posts, user?.uid],
  );

  const attendance = useMemo(
    () => (user ? getAttendanceFromPosts(user.uid, posts) : []),
    [user, posts],
  );

  const filteredPosts = useMemo(() => {
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case "monthly":
        startDate = getMonthStart(now);
        break;
      case "yearly":
        startDate = getYearStart(now);
        break;
      default:
        startDate = getWeekStart(now);
    }

    const startStr = startDate.toISOString().slice(0, 10);
    return approvedPosts.filter((p) => p.date >= startStr);
  }, [approvedPosts, period]);

  const periodStats = filteredPosts.reduce(
    (acc, p) => ({
      distance: acc.distance + p.distance,
      duration:
        acc.duration + calcDurationSeconds(p.startTime, p.endTime),
      count: acc.count + 1,
    }),
    { distance: 0, duration: 0, count: 0 },
  );

  return (
    <AuthGuard>
      <div className="page-container">
        <Header title="기록" />

        <Tabs
          items={periodTabs}
          activeKey={period}
          onChange={setPeriod}
          className="mb-6"
        />

        <Card className="mb-6">
          <h3 className="text-base font-bold text-secondary mb-4">기간 통계</h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">거리</p>
              <p className="text-lg font-bold text-secondary">
                {formatDistance(periodStats.distance)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">시간</p>
              <p className="text-lg font-bold text-secondary">
                {formatDuration(periodStats.duration)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">횟수</p>
              <p className="text-lg font-bold text-secondary">
                {periodStats.count}회
              </p>
            </div>
          </div>
        </Card>

        <AttendanceCalendar attendance={attendance} />

        <h3 className="text-base font-bold text-secondary mb-5 mt-8">인증 기록</h3>
        <RecordList
          posts={allPosts}
          totalCount={allPosts.length}
          period={period}
        />
      </div>
    </AuthGuard>
  );
}
