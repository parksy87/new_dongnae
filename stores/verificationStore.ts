import { create } from "zustand";
import type {
  VerificationFormData,
  VerificationPost,
  VerificationStatus,
} from "@/types";
import { MOCK_VERIFICATION_POSTS } from "@/lib/mockVerification";

const STORAGE_KEY = "dhb_ui_verifications";

type LegacyPost = VerificationPost & { time?: string };

function normalizePost(raw: LegacyPost): VerificationPost {
  const legacyTime = raw.time ?? "09:00";
  return {
    ...raw,
    distance: raw.distance ?? 0,
    startTime: raw.startTime ?? legacyTime,
    endTime: raw.endTime ?? legacyTime,
  };
}

function loadPosts(): VerificationPost[] {
  if (typeof window === "undefined") return MOCK_VERIFICATION_POSTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return MOCK_VERIFICATION_POSTS;
    const parsed = JSON.parse(raw) as LegacyPost[];
    return parsed.map(normalizePost);
  } catch {
    return MOCK_VERIFICATION_POSTS;
  }
}

function savePosts(posts: VerificationPost[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

interface VerificationState {
  posts: VerificationPost[];
  hydrate: () => void;
  createPost: (
    userId: string,
    nickname: string,
    data: VerificationFormData
  ) => VerificationPost;
  updatePost: (
    id: string,
    userId: string,
    data: VerificationFormData
  ) => boolean;
  getById: (id: string) => VerificationPost | undefined;
  getByUser: (userId: string) => VerificationPost[];
  getPending: () => VerificationPost[];
  approvePost: (id: string) => void;
  rejectPost: (id: string, reason?: string) => void;
  canEdit: (post: VerificationPost) => boolean;
}

export const useVerificationStore = create<VerificationState>((set, get) => ({
  posts: MOCK_VERIFICATION_POSTS,

  hydrate: () => {
    set({ posts: loadPosts() });
  },

  createPost: (userId, nickname, data) => {
    const now = new Date().toISOString();
    const post: VerificationPost = {
      id: `v-${Date.now()}`,
      userId,
      nickname,
      title: data.title,
      category: data.category,
      date: data.date,
      distance: data.distance,
      startTime: data.startTime,
      endTime: data.endTime,
      photos: data.photos,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    };
    const next = [post, ...get().posts];
    savePosts(next);
    set({ posts: next });
    return post;
  },

  updatePost: (id, userId, data) => {
    const post = get().posts.find((p) => p.id === id);
    if (!post || post.userId !== userId || post.status !== "pending") {
      return false;
    }
    const now = new Date().toISOString();
    const next = get().posts.map((p) =>
      p.id === id
        ? {
            ...p,
            ...data,
            updatedAt: now,
          }
        : p
    );
    savePosts(next);
    set({ posts: next });
    return true;
  },

  getById: (id) => get().posts.find((p) => p.id === id),

  getByUser: (userId) =>
    get()
      .posts.filter((p) => p.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),

  getPending: () =>
    get()
      .posts.filter((p) => p.status === "pending")
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),

  approvePost: (id) => {
    const now = new Date().toISOString();
    const next = get().posts.map((p) =>
      p.id === id ? { ...p, status: "approved" as VerificationStatus, approvedAt: now, updatedAt: now } : p
    );
    savePosts(next);
    set({ posts: next });
  },

  rejectPost: (id, reason) => {
    const now = new Date().toISOString();
    const next = get().posts.map((p) =>
      p.id === id
        ? {
            ...p,
            status: "rejected" as VerificationStatus,
            rejectedReason: reason || "승인 기준에 맞지 않습니다.",
            updatedAt: now,
          }
        : p
    );
    savePosts(next);
    set({ posts: next });
  },

  canEdit: (post) => post.status === "pending",
}));

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  pending: "승인 대기",
  approved: "승인 완료",
  rejected: "반려",
};
