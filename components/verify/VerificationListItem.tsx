"use client";

import Link from "next/link";
import Card from "@/components/ui/Card";
import VerificationStatusBadge from "@/components/verify/VerificationStatusBadge";
import { VERIFY_CATEGORY_LABELS } from "@/lib/constants";
import type { VerificationPost } from "@/types";
import { formatDate, formatDistance } from "@/lib/utils";
import { ChevronRight, ImageIcon } from "lucide-react";

interface VerificationListItemProps {
  post: VerificationPost;
  href: string;
  showAuthor?: boolean;
}

export default function VerificationListItem({
  post,
  href,
  showAuthor = false,
}: VerificationListItemProps) {
  return (
    <Link href={href} className="block">
      <Card className="flex items-center justify-between gap-3 hover:bg-gray/50 transition-colors">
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
            {post.startTime} ~ {post.endTime}
            {showAuthor && ` · ${post.nickname}`}
          </p>
        </div>
        <ChevronRight size={18} className="text-gray-400 shrink-0" />
      </Card>
    </Link>
  );
}
