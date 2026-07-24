"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import AuthGuard from "@/components/layout/AuthGuard";
import PageBackHeader from "@/components/layout/PageBackHeader";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import VerificationForm from "@/components/verify/VerificationForm";
import VerificationStatusBadge from "@/components/verify/VerificationStatusBadge";
import { useAuthStore } from "@/stores/authStore";
import { useVerificationStore } from "@/stores/verificationStore";
import { VERIFY_CATEGORY_LABELS } from "@/lib/constants";
import { toastError, toastSuccess } from "@/stores/toastStore";
import {
  formatDate,
  formatDistance,
  formatDurationFromTimes,
} from "@/lib/utils";
import type { VerificationFormData } from "@/types";
import { Pencil } from "lucide-react";

export default function VerificationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, hydrate: hydrateUser } = useAuthStore();
  const { hydrate, getById, fetchPost, updatePost, canEdit, approvePost, rejectPost } =
    useVerificationStore();
  const [editing, setEditing] = useState(false);
  const [loadingPost, setLoadingPost] = useState(true);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    const id = params.id as string;
    void (async () => {
      setLoadingPost(true);
      await fetchPost(id);
      setLoadingPost(false);
    })();
  }, [params.id, fetchPost]);

  const post = getById(params.id as string);
  const isOwner = post?.userId === user?.uid;
  const isAdmin = user?.isAdmin;
  const editable = post ? canEdit(post) && isOwner : false;

  const handleEditClick = () => {
    if (!post || !editable) return;
    setEditing(true);
  };

  const handleUpdate = async (data: VerificationFormData) => {
    if (!user || !post) return;
    const ok = await updatePost(post.id, user.uid, {
      ...data,
      title: data.title.trim(),
    });
    if (ok) {
      toastSuccess("인증 글이 수정되었습니다.");
      setEditing(false);
    } else {
      toastError(
        "수정할 수 없습니다. 승인 완료된 글은 문의하기를 이용해 주세요."
      );
    }
  };

  const handleApprove = async () => {
    if (!post || !isAdmin) return;
    try {
      await approvePost(post.id);
      await hydrateUser();
      toastSuccess("승인 처리되었습니다.");
    } catch {
      toastError("승인 처리에 실패했습니다.");
    }
  };

  const handleReject = async () => {
    if (!post || !isAdmin) return;
    const reason = prompt("반려 사유를 입력하세요 (선택)");
    try {
      await rejectPost(post.id, reason || undefined);
      toastSuccess("반려 처리되었습니다.");
    } catch {
      toastError("반려 처리에 실패했습니다.");
    }
  };

  if (loadingPost) {
    return (
      <AuthGuard>
        <div className="flex items-center justify-center min-h-screen text-gray-500">
          불러오는 중...
        </div>
      </AuthGuard>
    );
  }

  if (!post) {
    return (
      <AuthGuard>
        <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-4">
          <p className="text-gray-500">인증 글을 찾을 수 없습니다.</p>
          <Button onClick={() => router.replace("/mypage/verify")}>
            목록으로
          </Button>
        </div>
      </AuthGuard>
    );
  }

  if (!isOwner && !isAdmin) {
    return (
      <AuthGuard>
        <div className="flex flex-col items-center justify-center min-h-screen gap-4">
          <p className="text-gray-500">접근 권한이 없습니다.</p>
          <Button onClick={() => router.replace("/")}>홈으로</Button>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <div className="page-container">
        <PageBackHeader title={post.title} />

        <div className="flex items-center gap-2 mb-2 flex-wrap -mt-2">
          <VerificationStatusBadge status={post.status} />
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/20 text-secondary">
            {VERIFY_CATEGORY_LABELS[post.category]}
          </span>
          {isAdmin && (
            <span className="text-sm text-gray-500">{post.nickname}</span>
          )}
        </div>

        {post.status === "approved" && isOwner && (
          <Card className="mb-4 bg-gray/60 text-sm text-secondary leading-relaxed">
            <p className="font-bold mb-1">승인 완료</p>
            <p>
              관리자 승인 후에는 내용을 변경할 수 없습니다. 수정이 필요하면{" "}
              <Link href="/inquiries" className="underline font-medium">
                문의하기
              </Link>
              를 이용해 주세요.
            </p>
          </Card>
        )}

        {post.status === "rejected" && post.rejectedReason && (
          <Card className="mb-4 bg-red-50 text-sm text-red-700">
            <p className="font-bold mb-1">반려 사유</p>
            <p>{post.rejectedReason}</p>
          </Card>
        )}

        {editing ? (
          <VerificationForm
            initial={{
              title: post.title,
              category: post.category,
              date: post.date,
              distance: post.distance,
              startTime: post.startTime,
              endTime: post.endTime,
              photos: post.photos,
            }}
            onSubmit={handleUpdate}
            submitLabel="수정 저장"
          />
        ) : (
          <>
            <Card className="mb-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">날짜</p>
                  <p className="font-bold text-secondary">
                    {formatDate(post.date)}
                  </p>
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

            {isOwner && editable && (
              <div className="mb-4">
                <Button
                  variant="outline"
                  size="lg"
                  fullWidth
                  onClick={handleEditClick}
                  className="flex items-center gap-2"
                >
                  <Pencil size={18} />
                  수정하기
                </Button>
              </div>
            )}

            {isAdmin && post.status === "pending" && (
              <div className="grid grid-cols-2 gap-3">
                <Button size="lg" onClick={handleApprove}>
                  승인
                </Button>
                <Button size="lg" variant="danger" onClick={handleReject}>
                  반려
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </AuthGuard>
  );
}
