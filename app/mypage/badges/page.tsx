"use client";

import AuthGuard from "@/components/layout/AuthGuard";
import Header from "@/components/layout/Header";
import BadgeCodex from "@/components/mypage/BadgeCodex";
import { MOCK_BADGES, getBadgeProgressStats } from "@/lib/mockData";

export default function BadgesPage() {
  return (
    <AuthGuard>
      <div className="page-container">
        <Header title="배지 도감" />
        <p className="text-sm text-gray-500 mb-6 -mt-2">
          출석·거리·운동 배지를 모아 레벨을 올려 보세요.
        </p>
        <BadgeCodex badges={MOCK_BADGES} progress={getBadgeProgressStats()} />
      </div>
    </AuthGuard>
  );
}
