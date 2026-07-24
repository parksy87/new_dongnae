import { create } from "zustand";
import type { Inquiry, InquiryCategory } from "@/types";
import {
  createInquiry,
  deleteInquiry as deleteInquiryApi,
  fetchInquiries,
  fetchInquiry,
} from "@/lib/api/inquiry";

interface InquiryState {
  inquiries: Inquiry[];
  isLoading: boolean;
  hydrate: () => Promise<void>;
  addInquiry: (data: {
    email: string;
    category: InquiryCategory;
    title: string;
    content: string;
  }) => Promise<Inquiry>;
  deleteInquiry: (id: string) => Promise<boolean>;
  fetchById: (id: string) => Promise<Inquiry | null>;
  getById: (id: string) => Inquiry | undefined;
}

function upsertInquiry(inquiries: Inquiry[], inquiry: Inquiry) {
  const idx = inquiries.findIndex((i) => i.id === inquiry.id);
  if (idx === -1) return [inquiry, ...inquiries];
  const next = [...inquiries];
  next[idx] = inquiry;
  return next;
}

export const useInquiryStore = create<InquiryState>((set, get) => ({
  inquiries: [],
  isLoading: false,

  hydrate: async () => {
    set({ isLoading: true });
    try {
      const inquiries = await fetchInquiries();
      set({ inquiries, isLoading: false });
    } catch {
      set({ inquiries: [], isLoading: false });
    }
  },

  addInquiry: async (data) => {
    const inquiry = await createInquiry(data);
    set({ inquiries: upsertInquiry(get().inquiries, inquiry) });
    return inquiry;
  },

  deleteInquiry: async (id) => {
    try {
      await deleteInquiryApi(id);
      set({ inquiries: get().inquiries.filter((i) => i.id !== id) });
      return true;
    } catch {
      return false;
    }
  },

  fetchById: async (id) => {
    const cached = get().getById(id);
    if (cached) return cached;
    try {
      const inquiry = await fetchInquiry(id);
      set({ inquiries: upsertInquiry(get().inquiries, inquiry) });
      return inquiry;
    } catch {
      return null;
    }
  },

  getById: (id) => get().inquiries.find((i) => i.id === id),
}));
