"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import AuthGuard from "@/components/layout/AuthGuard";
import PageBackHeader from "@/components/layout/PageBackHeader";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import VerificationStatusBadge from "@/components/verify/VerificationStatusBadge";
import { useAuthStore } from "@/stores/authStore";
import { useVerificationStore } from "@/stores/verificationStore";
import { VERIFY_CATEGORY_LABELS } from "@/lib/constants";
import {
  formatDate,
  formatDistance,
  formatDurationFromTimes,
} from "@/lib/utils";

export default function RecordDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const { hydrate, getById } = useVerificationStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const post = getById(params.id as string);

  if (!post || post.userId !== user?.uid) {
    return (
      <AuthGuard>
        <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-4">
          <p className="text-gray-500">기록을 찾을 수 없습니다.</p>
          <Button onClick={() => router.replace("/records")}>돌아가기</Button>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <div className="page-container">
        <PageBackHeader title={post.title} />

        <div className="flex items-center gap-2 mb-4 flex-wrap -mt-2">
          <VerificationStatusBadge status={post.status} />
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/20 text-secondary">
            {VERIFY_CATEGORY_LABELS[post.category]}
          </span>
        </div>

        <Card className="mb-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500 mb-1">날짜</p>
              <p className="font-bold text-secondary">{formatDate(post.date)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">거리</p>
              <p className="font-bold text-secondary">
                {formatDistance(post.distance)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">운동 시간</p>
              <p className="font-bold text-secondary">
                {formatDurationFromTimes(post.startTime, post.endTime)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">시간</p>
              <p className="font-bold text-secondary">
                {post.startTime} ~ {post.endTime}
              </p>
            </div>
          </div>
        </Card>

        {post.photos.length > 0 ? (
          <Card className="mb-4">
            <h3 className="text-sm font-bold text-secondary mb-3">
              첨부 사진 ({post.photos.length}장)
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {post.photos.map((src, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-xl overflow-hidden bg-gray"
                >
                  <img
                    src={src}
                    alt={`첨부 ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </Card>
        ) : (
          <Card className="mb-4 text-center py-8 text-gray-500 text-sm">
            첨부된 사진이 없습니다.
          </Card>
        )}
      </div>
    </AuthGuard>
  );
}
