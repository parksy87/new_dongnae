"use client";

import Link from "next/link";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import VerificationStatusBadge from "@/components/verify/VerificationStatusBadge";
import { VERIFY_CATEGORY_LABELS } from "@/lib/constants";
import type { VerificationPost } from "@/types";
import {
  formatDate,
  formatDistance,
  formatDurationFromTimes,
} from "@/lib/utils";
import { ChevronRight, ImageIcon } from "lucide-react";

const PERIOD_LABELS: Record<string, string> = {
  weekly: "이번 주",
  monthly: "이번 달",
  yearly: "올해",
};

interface RecordListProps {
  posts: VerificationPost[];
  totalCount?: number;
  period?: string;
}

export default function RecordList({
  posts,
  totalCount = 0,
  period = "weekly",
}: RecordListProps) {
  if (posts.length === 0) {
    const periodLabel = PERIOD_LABELS[period] ?? "이 기간";
    const hasOtherRecords = totalCount > 0;

    return (
      <Card className="text-center py-8 px-4">
        <p className="font-bold text-secondary">
          {hasOtherRecords
            ? `${periodLabel} 인증 기록이 없어요`
            : "아직 인증 기록이 없어요"}
        </p>
        <p className="text-sm text-gray-500 mt-1">
          홈에서 인증하기를 눌러 기록을 남겨 보세요.
        </p>
        <Link href="/verify/new" className="block mt-6">
          <Button size="lg" fullWidth>
            인증하기
          </Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      {posts.map((post) => (
        <Link key={post.id} href={`/records/${post.id}`} className="block">
          <Card className="flex items-center justify-between gap-3 py-4 hover:bg-gray/50 transition-colors">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <VerificationStatusBadge status={post.status} />
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/20 text-secondary">
                  {VERIFY_CATEGORY_LABELS[post.category]}
                </span>
                {post.photos.length > 0 && (
                  <span className="text-xs text-gray-500 flex items-center gap-0.5">
                    <ImageIcon size={12} />
                    {post.photos.length}
                  </span>
                )}
              </div>
              <p className="font-bold text-secondary truncate">{post.title}</p>
              <p className="text-sm text-gray-500 mt-1">
                {formatDate(post.date)} · {formatDistance(post.distance)}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {formatDurationFromTimes(post.startTime, post.endTime)} ·{" "}
                {post.startTime} ~ {post.endTime}
              </p>
            </div>
            <ChevronRight size={18} className="text-gray-400 shrink-0" />
          </Card>
        </Link>
      ))}
    </div>
  );
}
