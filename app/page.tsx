"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import AuthGuard from "@/components/layout/AuthGuard";
import Header from "@/components/layout/Header";
import AttendanceCard from "@/components/home/AttendanceCard";
import WeeklyStatsCard from "@/components/home/WeeklyStatsCard";
import DailyQuoteCard from "@/components/home/DailyQuoteCard";
import AnnouncementBanner from "@/components/home/AnnouncementBanner";
import { useAuthStore } from "@/stores/authStore";
import { useVerificationStore } from "@/stores/verificationStore";
import { useNoticeStore } from "@/stores/noticeStore";
import {
  countWeeklyAttendance,
  getAttendanceFromPosts,
  getWeeklyStatsFromPosts,
  isAttendedToday,
} from "@/lib/stats";
import { APP_SUB_SLOGAN } from "@/lib/constants";

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const hydrate = useVerificationStore((s) => s.hydrate);
  const posts = useVerificationStore((s) => s.posts);
  const hydrateNotices = useNoticeStore((s) => s.hydrate);
  const announcements = useNoticeStore((s) => s.announcements);

  const attendance = useMemo(
    () => (user ? getAttendanceFromPosts(user.uid, posts) : []),
    [user, posts],
  );
  const weeklyStats = useMemo(() => getWeeklyStatsFromPosts(posts), [posts]);
  const isAttended = isAttendedToday(attendance);
  const weeklyAttendanceCount = countWeeklyAttendance(attendance);

  useEffect(() => {
    hydrateNotices();
    if (user) void hydrate();
  }, [user, hydrate, hydrateNotices]);

  return (
    <AuthGuard>
      <div className="page-container">
        <Header showAdminNotification />
        <p className="text-sm text-gray-500 mb-4 -mt-2">{APP_SUB_SLOGAN}</p>

        <AnnouncementBanner announcements={announcements} />

        <AttendanceCard
          isAttended={isAttended}
          streak={user?.streak || 0}
          weeklyAttendanceCount={weeklyAttendanceCount}
          weeklyGoal={user?.weeklyAttendanceGoal || 5}
        />

        <div className="flex justify-center mb-8">
          <button
            type="button"
            onClick={() => router.push("/verify/new")}
            className="w-48 h-48 bg-logo rounded-full flex flex-col items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-transform"
          >
            <Image
              src="/icons/icon-mark.png"
              alt=""
              width={72}
              height={72}
              className="mb-2"
              priority
            />
            <span className="text-xl font-bold text-secondary">인증하기</span>
          </button>
        </div>

        <WeeklyStatsCard
          distance={weeklyStats.distance}
          duration={weeklyStats.duration}
          count={weeklyStats.count}
        />

        <DailyQuoteCard />

        <p className="text-center text-xs text-gray-400 mt-6">
          <Link href="/terms" className="underline">
            이용약관
          </Link>
          {" · "}
          <Link href="/privacy" className="underline">
            개인정보처리방침
          </Link>
        </p>
      </div>
    </AuthGuard>
  );
}
