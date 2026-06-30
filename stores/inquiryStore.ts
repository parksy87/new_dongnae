import { create } from "zustand";
import type { Inquiry, InquiryCategory } from "@/types";
import { MOCK_INQUIRIES } from "@/lib/mockData";

const INQUIRY_KEY = "dhb_ui_inquiries";

function loadInquiries(): Inquiry[] {
  if (typeof window === "undefined") return MOCK_INQUIRIES;
  try {
    const raw = localStorage.getItem(INQUIRY_KEY);
    if (!raw) return MOCK_INQUIRIES;
    return JSON.parse(raw) as Inquiry[];
  } catch {
    return MOCK_INQUIRIES;
  }
}

function saveInquiries(inquiries: Inquiry[]) {
  localStorage.setItem(INQUIRY_KEY, JSON.stringify(inquiries));
}

interface InquiryState {
  inquiries: Inquiry[];
  hydrate: () => void;
  addInquiry: (data: {
    userId: string;
    nickname: string;
    email: string;
    category: InquiryCategory;
    title: string;
    content: string;
  }) => void;
  deleteInquiry: (id: string) => void;
  getById: (id: string) => Inquiry | undefined;
}

export const useInquiryStore = create<InquiryState>((set, get) => ({
  inquiries: MOCK_INQUIRIES,

  hydrate: () => {
    set({ inquiries: loadInquiries() });
  },

  addInquiry: (data) => {
    const inquiry: Inquiry = {
      id: `i-${Date.now()}`,
      ...data,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    const next = [inquiry, ...get().inquiries];
    saveInquiries(next);
    set({ inquiries: next });
  },

  deleteInquiry: (id) => {
    const next = get().inquiries.filter((i) => i.id !== id);
    saveInquiries(next);
    set({ inquiries: next });
  },

  getById: (id) => get().inquiries.find((i) => i.id === id),
}));
