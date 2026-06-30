"use client";

import { VerificationStatus } from "@/types";
import { VERIFICATION_STATUS_LABELS } from "@/stores/verificationStore";
import { cn } from "@/lib/utils";

interface VerificationStatusBadgeProps {
  status: VerificationStatus;
  className?: string;
}

export default function VerificationStatusBadge({
  status,
  className,
}: VerificationStatusBadgeProps) {
  return (
    <span
      className={cn(
        "text-xs font-bold px-2 py-0.5 rounded-full",
        status === "pending" && "bg-gray text-gray-600",
        status === "approved" && "bg-success/20 text-success",
        status === "rejected" && "bg-red-100 text-red-600",
        className
      )}
    >
      {VERIFICATION_STATUS_LABELS[status]}
    </span>
  );
}
