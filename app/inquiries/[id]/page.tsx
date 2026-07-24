"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AuthGuard from "@/components/layout/AuthGuard";
import PageBackHeader from "@/components/layout/PageBackHeader";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useAuthStore } from "@/stores/authStore";
import { useInquiryStore } from "@/stores/inquiryStore";
import { toastSuccess, toastError } from "@/stores/toastStore";
import { INQUIRY_STATUS_LABELS, getInquiryCategoryLabel } from "@/lib/constants";
import type { Inquiry } from "@/types";
import { cn } from "@/lib/utils";

export default function InquiryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const { fetchById, deleteInquiry } = useInquiryStore();
  const [inquiry, setInquiry] = useState<Inquiry | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const post = await fetchById(params.id as string);
      if (active) {
        setInquiry(post);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchById, params.id]);

  if (loading) {
    return (
      <AuthGuard>
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-gray-500">불러오는 중...</p>
        </div>
      </AuthGuard>
    );
  }

  if (!inquiry || inquiry.userId !== user?.uid) {
    return (
      <AuthGuard>
        <div className="flex flex-col items-center justify-center min-h-screen gap-4">
          <p className="text-gray-500">문의를 찾을 수 없습니다.</p>
          <Button onClick={() => router.replace("/inquiries")}>목록으로</Button>
        </div>
      </AuthGuard>
    );
  }

  const createdDate = new Date(inquiry.createdAt);
  const dateStr = `${createdDate.getFullYear()}년 ${createdDate.getMonth() + 1}월 ${createdDate.getDate()}일`;

  const answeredStr = inquiry.answeredAt
    ? (() => {
        const d = new Date(inquiry.answeredAt!);
        return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
      })()
    : "";

  const handleDelete = async () => {
    if (!confirm("이 문의를 삭제하시겠습니까?")) return;
    const ok = await deleteInquiry(inquiry.id);
    if (ok) {
      toastSuccess("문의가 삭제되었습니다.");
      router.replace("/inquiries");
    } else {
      toastError("문의 삭제에 실패했습니다.");
    }
  };

  return (
    <AuthGuard>
      <div className="page-container">
        <PageBackHeader title={inquiry.title} />

        <div className="flex items-center gap-2 mb-4 flex-wrap -mt-2">
          <span
            className={cn(
              "text-xs font-bold px-2 py-1 rounded-full",
              inquiry.status === "answered"
                ? "bg-success/20 text-success"
                : "bg-gray text-gray-500"
            )}
          >
            {INQUIRY_STATUS_LABELS[inquiry.status]}
          </span>
          <span className="text-xs font-medium px-2 py-1 rounded-full bg-primary/20 text-secondary">
            {getInquiryCategoryLabel(inquiry.category)}
          </span>
          <span className="text-sm text-gray-400">{dateStr}</span>
        </div>

        <Card className="mb-4">
          <h3 className="text-sm font-bold text-secondary mb-2">문의 내용</h3>
          <p className="text-secondary leading-relaxed whitespace-pre-wrap">
            {inquiry.content}
          </p>
        </Card>

        {inquiry.status === "answered" && inquiry.answer && (
          <Card className="mb-6 bg-primary/10 border-2 border-primary/30">
            <h3 className="text-sm font-bold text-secondary mb-1">답변</h3>
            {answeredStr && (
              <p className="text-xs text-gray-500 mb-2">{answeredStr}</p>
            )}
            <p className="text-secondary leading-relaxed whitespace-pre-wrap">
              {inquiry.answer}
            </p>
          </Card>
        )}

        {inquiry.status === "pending" && (
          <Button variant="danger" size="lg" fullWidth onClick={handleDelete}>
            문의 삭제
          </Button>
        )}
      </div>
    </AuthGuard>
  );
}
