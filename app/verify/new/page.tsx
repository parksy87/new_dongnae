"use client";

import { useRouter } from "next/navigation";
import AuthGuard from "@/components/layout/AuthGuard";
import PageBackHeader from "@/components/layout/PageBackHeader";
import VerificationForm from "@/components/verify/VerificationForm";
import { useAuthStore } from "@/stores/authStore";
import { useVerificationStore } from "@/stores/verificationStore";
import { toastError, toastSuccess } from "@/stores/toastStore";
import type { VerificationFormData } from "@/types";

export default function NewVerificationPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const createPost = useVerificationStore((s) => s.createPost);

  const handleSubmit = async (data: VerificationFormData) => {
    if (!user) return;

    try {
      const post = await createPost(user.uid, user.nickname, data);
      toastSuccess("인증 글이 등록되었습니다. 관리자 승인을 기다려 주세요.");
      router.replace(`/verify/${post.id}`);
    } catch {
      toastError("인증 글 등록에 실패했습니다.");
    }
  };

  return (
    <AuthGuard>
      <div className="page-container">
        <PageBackHeader
          title="인증하기"
          subtitle="모든 항목을 입력하고 사진을 첨부해 주세요. 관리자 승인 후 출석·랭킹에 반영됩니다."
        />

        <VerificationForm onSubmit={handleSubmit} showEditNotice={false} />
      </div>
    </AuthGuard>
  );
}
