import { create } from "zustand";
import type { Announcement } from "@/types";
import { fetchAnnouncements } from "@/lib/api/notice";

interface NoticeState {
  announcements: Announcement[];
  isLoading: boolean;
  hydrate: () => Promise<void>;
}

export const useNoticeStore = create<NoticeState>((set) => ({
  announcements: [],
  isLoading: false,

  hydrate: async () => {
    set({ isLoading: true });
    try {
      const announcements = await fetchAnnouncements();
      set({ announcements, isLoading: false });
    } catch {
      set({ announcements: [], isLoading: false });
    }
  },
}));
