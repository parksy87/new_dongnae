import type { Attendance, Badge, User, VerificationPost } from "@/types";
import {
  BADGE_DEFINITIONS,
  isBadgeEarned,
  type BadgeProgressStats,
} from "@/lib/badges";
import {
  calcDurationSeconds,
  getTodayDateString,
  getWeekStart,
  toDateString,
} from "@/lib/utils";

export function getApprovedPosts(posts: VerificationPost[]): VerificationPost[] {
  return posts.filter((p) => p.status === "approved");
}

export function getAttendanceFromPosts(
  userId: string,
  posts: VerificationPost[],
): Attendance[] {
  const dates = new Set(
    getApprovedPosts(posts)
      .map((p) => p.date)
      .filter(Boolean),
  );
  return [...dates]
    .sort()
    .map((date) => ({ userId, date, status: true }));
}

export function getWeekStartString(date = new Date()): string {
  return toDateString(getWeekStart(date));
}

export function countWeeklyAttendance(attendance: Attendance[]): number {
  const weekStart = getWeekStartString();
  return attendance.filter((a) => a.status && a.date >= weekStart).length;
}

export function getWeeklyStatsFromPosts(posts: VerificationPost[]) {
  const weekStart = getWeekStartString();
  const weekly = getApprovedPosts(posts).filter((p) => p.date >= weekStart);

  return weekly.reduce(
    (acc, p) => ({
      distance: acc.distance + p.distance,
      duration: acc.duration + calcDurationSeconds(p.startTime, p.endTime),
      count: acc.count + 1,
    }),
    { distance: 0, duration: 0, count: 0 },
  );
}

export function isAttendedToday(attendance: Attendance[]): boolean {
  const today = getTodayDateString();
  return attendance.some((a) => a.date === today && a.status);
}

export function getBadgeProgressStats(
  user: User | null,
  posts: VerificationPost[],
): BadgeProgressStats {
  const approved = getApprovedPosts(posts);
  const dates = new Set(approved.map((p) => p.date));

  return {
    attendanceDays: dates.size,
    totalDistance:
      user?.totalDistance ??
      approved.reduce((sum, p) => sum + p.distance, 0),
    walkingCount: approved.filter((p) => p.category === "walking").length,
    strollingCount: approved.filter((p) => p.category === "strolling").length,
    runningCount: approved.filter((p) => p.category === "running").length,
  };
}

export function computeEarnedBadges(
  userId: string,
  stats: BadgeProgressStats,
): Badge[] {
  return BADGE_DEFINITIONS.filter((def) => isBadgeEarned(def, stats)).map(
    (def) => ({
      userId,
      badgeType: def.type,
      createdAt: new Date().toISOString(),
    }),
  );
}
