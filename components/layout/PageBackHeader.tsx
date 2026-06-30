"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageBackHeaderProps {
  title: string;
  subtitle?: string;
  className?: string;
}

export default function PageBackHeader({
  title,
  subtitle,
  className,
}: PageBackHeaderProps) {
  const router = useRouter();

  return (
    <div className={cn("mb-6", className)}>
      <button
        type="button"
        onClick={() => router.back()}
        className="flex items-center gap-0.5 text-secondary -ml-1 max-w-full"
      >
        <ChevronLeft size={26} className="shrink-0" strokeWidth={2.5} />
        <h1 className="text-2xl font-bold truncate">{title}</h1>
      </button>
      {subtitle && (
        <p className="text-sm text-gray-500 mt-2 pl-1">{subtitle}</p>
      )}
    </div>
  );
}
