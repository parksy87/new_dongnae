export type WorkoutType = "walking" | "running" | "strolling";

export type VerificationStatus = "pending" | "approved" | "rejected";

export interface User {
  uid: string;
  email: string;
  nickname: string;
  profileImage: string;
  level: number;
  streak: number;
  totalDistance: number;
  totalDuration: number;
  totalWorkoutCount: number;
  weeklyAttendanceGoal: number;
  createdAt: string;
  isAdmin?: boolean;
}

/** 인증 게시판 글 (그누보드 연동 2차) */
export interface VerificationPost {
  id: string;
  userId: string;
  nickname: string;
  title: string;
  category: WorkoutType;
  date: string;
  distance: number;
  startTime: string;
  endTime: string;
  photos: string[];
  status: VerificationStatus;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
  rejectedReason?: string;
}

export interface Workout {
  id: string;
  userId: string;
  type: WorkoutType;
  distance: number;
  duration: number;
  pace: number;
  calories: number;
  memo: string;
  createdAt: string;
}

export interface Attendance {
  userId: string;
  date: string;
  status: boolean;
}

export interface Badge {
  userId: string;
  badgeType: string;
  createdAt: string;
}

export type RankingMetric = "distance" | "attendance";
export type RankingPeriod = "weekly" | "monthly";

export interface RankingEntry {
  userId: string;
  nickname: string;
  profileImage: string;
  totalDistance: number;
  attendanceCount: number;
  rank: number;
}

export type InquiryStatus = "pending" | "answered";
export type InquiryCategory = "bug" | "improvement" | "usage" | "other";

export interface Inquiry {
  id: string;
  userId: string;
  nickname: string;
  email: string;
  category?: InquiryCategory;
  title: string;
  content: string;
  status: InquiryStatus;
  answer?: string;
  answeredAt?: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: string;
}

export interface VerificationFormData {
  title: string;
  category: WorkoutType;
  date: string;
  distance: number;
  startTime: string;
  endTime: string;
  photos: string[];
}
