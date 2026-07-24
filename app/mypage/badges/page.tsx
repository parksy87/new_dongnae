"use client";

import { useEffect, useMemo } from "react";
import AuthGuard from "@/components/layout/AuthGuard";
import Header from "@/components/layout/Header";
import BadgeCodex from "@/components/mypage/BadgeCodex";
import { useAuthStore } from "@/stores/authStore";
import { useVerificationStore } from "@/stores/verificationStore";
import {
  computeEarnedBadges,
  getBadgeProgressStats,
} from "@/lib/stats";

export default function BadgesPage() {
  const { user } = useAuthStore();
  const { hydrate, posts, getByUser } = useVerificationStore();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const myPosts = useMemo(
    () => (user ? getByUser(user.uid) : []),
    [user, getByUser, posts],
  );

  const progress = useMemo(
    () => getBadgeProgressStats(user, myPosts),
    [user, myPosts],
  );
  const badges = useMemo(
    () => (user ? computeEarnedBadges(user.uid, progress) : []),
    [user, progress],
  );

  return (
    <AuthGuard>
      <div className="page-container">
        <Header title="배지 도감" />
        <p className="text-sm text-gray-500 mb-6 -mt-2">
          출석·거리·운동 배지를 모아 레벨을 올려 보세요.
        </p>
        <BadgeCodex badges={badges} progress={progress} />
      </div>
    </AuthGuard>
  );
}
