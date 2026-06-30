"use client";

import { X } from "lucide-react";
import { useToastStore } from "@/stores/toastStore";
import { cn } from "@/lib/utils";

export default function ToastContainer() {
  const { toasts, dismiss } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] w-full max-w-[440px] px-4 space-y-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-2xl shadow-lg text-sm font-medium",
            t.type === "success" && "bg-success text-white",
            t.type === "error" && "bg-red-500 text-white",
            t.type === "info" && "bg-secondary text-white"
          )}
        >
          <span>{t.message}</span>
          <button onClick={() => dismiss(t.id)} aria-label="닫기">
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
