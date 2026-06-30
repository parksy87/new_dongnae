import type {
  Announcement,
  Attendance,
  Badge,
  Inquiry,
  RankingEntry,
  User,
  Workout,
} from "@/types";
import { getAvatarPath } from "@/lib/avatars";
import { getTodayDateString, toDateString } from "@/lib/utils";

const DEMO_UID = "demo";

export const MOCK_USER: User = {
  uid: DEMO_UID,
  email: "demo@dongne.local",
  nickname: "동네러너",
  profileImage: getAvatarPath("rabbit"),
  level: 4,
  streak: 5,
  totalDistance: 42_500,
  totalDuration: 18_600,
  totalWorkoutCount: 28,
  weeklyAttendanceGoal: 5,
  createdAt: "2025-11-01T00:00:00.000Z",
};

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return toDateString(d);
}

export const MOCK_ATTENDANCE: Attendance[] = [
  { userId: DEMO_UID, date: getTodayDateString(), status: true },
  ...[1, 2, 3, 4, 6, 7, 9, 10].map((n) => ({
    userId: DEMO_UID,
    date: daysAgo(n),
    status: true,
  })),
];

export const MOCK_WORKOUTS: Workout[] = [
  {
    id: "w1",
    userId: DEMO_UID,
    type: "walking",
    distance: 3200,
    duration: 2340,
    pace: 731,
    calories: 128,
    memo: "아침 산책 인증",
    createdAt: `${getTodayDateString()}T07:30:00.000Z`,
  },
  {
    id: "w2",
    userId: DEMO_UID,
    type: "strolling",
    distance: 2100,
    duration: 1800,
    pace: 857,
    calories: 54,
    memo: "",
    createdAt: `${daysAgo(1)}T18:00:00.000Z`,
  },
  {
    id: "w3",
    userId: DEMO_UID,
    type: "running",
    distance: 5100,
    duration: 1920,
    pace: 376,
    calories: 306,
    memo: "저녁 러닝",
    createdAt: `${daysAgo(2)}T19:15:00.000Z`,
  },
  {
    id: "w4",
    userId: DEMO_UID,
    type: "walking",
    distance: 2800,
    duration: 2100,
    pace: 750,
    calories: 112,
    memo: "",
    createdAt: `${daysAgo(3)}T08:00:00.000Z`,
  },
  {
    id: "w5",
    userId: DEMO_UID,
    type: "walking",
    distance: 4500,
    duration: 3000,
    pace: 667,
    calories: 180,
    memo: "주말 장거리",
    createdAt: `${daysAgo(6)}T10:00:00.000Z`,
  },
];

export const MOCK_BADGES: Badge[] = [
  { userId: DEMO_UID, badgeType: "attend_1", createdAt: "2025-11-02T00:00:00.000Z" },
  { userId: DEMO_UID, badgeType: "attend_3", createdAt: "2025-11-05T00:00:00.000Z" },
  { userId: DEMO_UID, badgeType: "dist_1000", createdAt: "2025-11-03T00:00:00.000Z" },
  { userId: DEMO_UID, badgeType: "walk_1", createdAt: "2025-11-02T00:00:00.000Z" },
  { userId: DEMO_UID, badgeType: "walk_3", createdAt: "2025-11-10T00:00:00.000Z" },
];

export const MOCK_RANKING: RankingEntry[] = [
  {
    userId: "u1",
    nickname: "산책왕",
    profileImage: getAvatarPath("tiger"),
    totalDistance: 52_000,
    attendanceCount: 6,
    rank: 1,
  },
  {
    userId: "u2",
    nickname: "아침러너",
    profileImage: getAvatarPath("horse"),
    totalDistance: 48_300,
    attendanceCount: 5,
    rank: 2,
  },
  {
    userId: DEMO_UID,
    nickname: MOCK_USER.nickname,
    profileImage: MOCK_USER.profileImage,
    totalDistance: 42_500,
    attendanceCount: 5,
    rank: 3,
  },
  {
    userId: "u4",
    nickname: "느림보",
    profileImage: getAvatarPath("ox"),
    totalDistance: 38_000,
    attendanceCount: 4,
    rank: 4,
  },
  {
    userId: "u5",
    nickname: "동네친구",
    profileImage: getAvatarPath("dog"),
    totalDistance: 35_200,
    attendanceCount: 4,
    rank: 5,
  },
  {
    userId: "u6",
    nickname: "햇살",
    profileImage: getAvatarPath("rooster"),
    totalDistance: 31_000,
    attendanceCount: 3,
    rank: 6,
  },
  {
    userId: "u7",
    nickname: "걸어요",
    profileImage: getAvatarPath("goat"),
    totalDistance: 28_500,
    attendanceCount: 3,
    rank: 7,
  },
  {
    userId: "u8",
    nickname: "저녁산책",
    profileImage: getAvatarPath("pig"),
    totalDistance: 25_000,
    attendanceCount: 2,
    rank: 8,
  },
  {
    userId: "u9",
    nickname: "초보",
    profileImage: getAvatarPath("rat"),
    totalDistance: 12_000,
    attendanceCount: 2,
    rank: 9,
  },
  {
    userId: "u10",
    nickname: "새싹",
    profileImage: getAvatarPath("rabbit"),
    totalDistance: 8_500,
    attendanceCount: 1,
    rank: 10,
  },
];

export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "a1",
    title: "동네한바퀴 서비스 오픈 안내",
    content:
      "동네한바퀴에 오신 것을 환영합니다!\n매일 동네 한 바퀴, 출석 인증으로 건강한 습관을 만들어 보세요.",
    isPinned: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "a2",
    title: "인증 방법 안내",
    content:
      "운동 앱 캡처 또는 거리·시간을 입력해 인증 글을 작성해 주세요.\n운영자 확인 후 출석이 반영됩니다.",
    isPinned: false,
    createdAt: "2026-02-15T00:00:00.000Z",
  },
];

export const MOCK_INQUIRIES: Inquiry[] = [
  {
    id: "i1",
    userId: DEMO_UID,
    nickname: MOCK_USER.nickname,
    email: MOCK_USER.email,
    category: "usage",
    title: "출석 조건이 궁금해요",
    content: "걷기와 산책의 출석 기준이 같은가요?",
    status: "answered",
    answer: "네, 동일한 출석 기준이 적용됩니다. 자세한 내용은 공지를 참고해 주세요.",
    answeredAt: "2026-03-01T10:00:00.000Z",
    createdAt: "2026-02-28T14:00:00.000Z",
  },
  {
    id: "i2",
    userId: DEMO_UID,
    nickname: MOCK_USER.nickname,
    email: MOCK_USER.email,
    category: "improvement",
    title: "랭킹에 지역 필터 추가 요청",
    content: "우리 동네 사람들끼리만 랭킹을 볼 수 있으면 좋겠어요.",
    status: "pending",
    createdAt: "2026-03-10T09:00:00.000Z",
  },
];

export function getMockWeeklyStats() {
  const weekStart = toDateString(
    (() => {
      const d = new Date();
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      d.setDate(diff);
      d.setHours(0, 0, 0, 0);
      return d;
    })()
  );

  const weekly = MOCK_WORKOUTS.filter((w) => w.createdAt.slice(0, 10) >= weekStart);
  return weekly.reduce(
    (acc, w) => ({
      distance: acc.distance + w.distance,
      duration: acc.duration + w.duration,
      count: acc.count + 1,
    }),
    { distance: 0, duration: 0, count: 0 }
  );
}

export function countWeeklyAttendance(attendance = MOCK_ATTENDANCE): number {
  const weekStart = toDateString(
    (() => {
      const d = new Date();
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      d.setDate(diff);
      d.setHours(0, 0, 0, 0);
      return d;
    })()
  );
  return attendance.filter((a) => a.status && a.date >= weekStart).length;
}

export function getBadgeProgressStats() {
  return {
    attendanceDays: MOCK_ATTENDANCE.filter((a) => a.status).length,
    totalDistance: MOCK_USER.totalDistance,
    walkingCount: MOCK_WORKOUTS.filter((w) => w.type === "walking").length,
    strollingCount: MOCK_WORKOUTS.filter((w) => w.type === "strolling").length,
    runningCount: MOCK_WORKOUTS.filter((w) => w.type === "running").length,
  };
}
