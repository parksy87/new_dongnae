"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "@/components/layout/AuthGuard";
import Header from "@/components/layout/Header";
import InquiryList from "@/components/inquiries/InquiryList";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { useInquiryStore } from "@/stores/inquiryStore";
import { toastSuccess, toastError } from "@/stores/toastStore";
import { PenLine } from "lucide-react";

export default function InquiriesPage() {
  const router = useRouter();
  const { inquiries, hydrate, deleteInquiry, isLoading } = useInquiryStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const handleDelete = async (inquiry: { id: string }) => {
    if (!confirm("이 문의를 삭제하시겠습니까?")) return;
    const ok = await deleteInquiry(inquiry.id);
    if (ok) {
      toastSuccess("문의가 삭제되었습니다.");
    } else {
      toastError("문의 삭제에 실패했습니다.");
    }
  };

  return (
    <AuthGuard>
      <div className="page-container">
        <Header title="문의하기" />

        <p className="text-sm text-gray-500 mb-6 -mt-2">
          서비스 이용 중 궁금한 점을 남겨주세요.
        </p>

        <Button
          size="lg"
          fullWidth
          className="mb-6 flex items-center gap-2"
          onClick={() => router.push("/inquiries/new")}
        >
          <PenLine size={20} />
          새 문의 작성
        </Button>

        <h3 className="text-base font-bold text-secondary mb-3">내 문의 내역</h3>

        {isLoading ? (
          <p className="text-sm text-gray-400 text-center py-8">불러오는 중...</p>
        ) : inquiries.length === 0 ? (
          <EmptyState
            emoji="💬"
            title="아직 문의 내역이 없어요"
            description="궁금한 점이 있으면 새 문의를 작성해 주세요."
          />
        ) : (
          <InquiryList inquiries={inquiries} onDelete={handleDelete} />
        )}
      </div>
    </AuthGuard>
  );
}
