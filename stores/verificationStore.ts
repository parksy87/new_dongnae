import { create } from "zustand";
import type {
  VerificationFormData,
  VerificationPost,
  VerificationStatus,
} from "@/types";
import {
  approveVerificationPost,
  createVerificationPost,
  fetchVerificationPost,
  fetchVerificationPosts,
  rejectVerificationPost,
  updateVerificationPost,
} from "@/lib/api/verify";

interface VerificationState {
  posts: VerificationPost[];
  isLoading: boolean;
  hydrate: () => Promise<void>;
  refreshForUser: (userId: string, isAdmin: boolean) => Promise<void>;
  fetchPost: (id: string) => Promise<VerificationPost | null>;
  createPost: (
    userId: string,
    nickname: string,
    data: VerificationFormData,
  ) => Promise<VerificationPost>;
  updatePost: (
    id: string,
    userId: string,
    data: VerificationFormData,
  ) => Promise<boolean>;
  getById: (id: string) => VerificationPost | undefined;
  getByUser: (userId: string) => VerificationPost[];
  getPending: () => VerificationPost[];
  approvePost: (id: string) => Promise<void>;
  rejectPost: (id: string, reason?: string) => Promise<void>;
  canEdit: (post: VerificationPost) => boolean;
}

function upsertPost(posts: VerificationPost[], post: VerificationPost) {
  const idx = posts.findIndex((p) => p.id === post.id);
  if (idx === -1) return [post, ...posts];
  const next = [...posts];
  next[idx] = post;
  return next;
}

export const useVerificationStore = create<VerificationState>((set, get) => ({
  posts: [],
  isLoading: false,

  hydrate: async () => {
    set({ isLoading: true });
    try {
      const posts = await fetchVerificationPosts("mine");
      set({ posts, isLoading: false });
    } catch {
      set({ posts: [], isLoading: false });
    }
  },

  refreshForUser: async (_userId, isAdmin) => {
    set({ isLoading: true });
    try {
      const [mine, pending] = await Promise.all([
        fetchVerificationPosts("mine"),
        isAdmin ? fetchVerificationPosts("pending") : Promise.resolve([]),
      ]);
      const merged = new Map<string, VerificationPost>();
      for (const post of [...mine, ...pending]) {
        merged.set(post.id, post);
      }
      set({ posts: Array.from(merged.values()), isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchPost: async (id) => {
    try {
      const post = await fetchVerificationPost(id);
      set({ posts: upsertPost(get().posts, post) });
      return post;
    } catch {
      return null;
    }
  },

  createPost: async (_userId, _nickname, data) => {
    const post = await createVerificationPost(data);
    set({ posts: upsertPost(get().posts, post) });
    return post;
  },

  updatePost: async (id, _userId, data) => {
    try {
      const post = await updateVerificationPost(id, data);
      set({ posts: upsertPost(get().posts, post) });
      return true;
    } catch {
      return false;
    }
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

  approvePost: async (id) => {
    const post = await approveVerificationPost(id);
    set({ posts: upsertPost(get().posts, post) });
  },

  rejectPost: async (id, reason) => {
    const post = await rejectVerificationPost(id, reason);
    set({ posts: upsertPost(get().posts, post) });
  },

  canEdit: (post) => post.status === "pending",
}));

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  pending: "승인 대기",
  approved: "승인 완료",
  rejected: "반려",
};
