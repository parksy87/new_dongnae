"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Bell } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { useVerificationStore } from "@/stores/verificationStore";

export default function AdminNotificationBell() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { hydrate, getPending } = useVerificationStore();

  useEffect(() => {
    if (user?.isAdmin) hydrate();
  }, [user?.isAdmin, hydrate]);

  if (!user?.isAdmin) return null;

  const pendingCount = getPending().length;

  return (
    <button
      type="button"
      onClick={() => router.push("/mypage/verify")}
      className="relative p-2 rounded-xl hover:bg-gray/80 transition-colors shrink-0"
      aria-label={`승인 대기 ${pendingCount}건`}
    >
      <Bell size={24} className="text-secondary" />
      {pendingCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold">
          {pendingCount > 99 ? "99+" : pendingCount}
        </span>
      )}
    </button>
  );
}
