"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "@/components/layout/AuthGuard";
import PageBackHeader from "@/components/layout/PageBackHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { useAuthStore } from "@/stores/authStore";
import { useInquiryStore } from "@/stores/inquiryStore";
import { toastSuccess, toastError } from "@/stores/toastStore";
import {
  INQUIRY_CATEGORIES,
  INQUIRY_CATEGORY_LABELS,
  INQUIRY_CATEGORY_PLACEHOLDERS,
} from "@/lib/constants";
import { InquiryCategory } from "@/types";
import { cn } from "@/lib/utils";

export default function NewInquiryPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const addInquiry = useInquiryStore((s) => s.addInquiry);

  const [category, setCategory] = useState<InquiryCategory | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const placeholders = category
    ? INQUIRY_CATEGORY_PLACEHOLDERS[category]
    : INQUIRY_CATEGORY_PLACEHOLDERS.other;

  const handleSubmit = async () => {
    if (!user) return;
    if (!category) {
      toastError("카테고리를 선택해주세요.");
      return;
    }
    if (!title.trim()) {
      toastError("제목을 입력해주세요.");
      return;
    }
    if (!content.trim()) {
      toastError("내용을 입력해주세요.");
      return;
    }

    setSubmitting(true);
    try {
      await addInquiry({
        email: user.email,
        category,
        title: title.trim(),
        content: content.trim(),
      });
      toastSuccess("문의가 등록되었습니다.");
      router.replace("/inquiries");
    } catch {
      toastError("문의 등록에 실패했습니다.");
      setSubmitting(false);
    }
  };

  return (
    <AuthGuard>
      <div className="page-container">
        <PageBackHeader
          title="새 문의 작성"
          subtitle="답변은 문의 내역에서 확인할 수 있습니다."
        />

        <Card className="space-y-4 mb-6">
          <div>
            <label className="text-sm font-bold text-secondary mb-2 block">
              카테고리
            </label>
            <div className="grid grid-cols-2 gap-2">
              {INQUIRY_CATEGORIES.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategory(key)}
                  className={cn(
                    "p-3 rounded-xl text-sm font-medium text-left transition-colors",
                    category === key
                      ? "bg-primary text-secondary"
                      : "bg-gray text-secondary hover:bg-gray-200"
                  )}
                >
                  {INQUIRY_CATEGORY_LABELS[key]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-secondary mb-2 block">
              제목
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={placeholders.title}
              maxLength={50}
              className="w-full p-3 bg-gray rounded-xl text-secondary text-base focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-secondary mb-2 block">
              내용
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={placeholders.content}
              maxLength={1000}
              className="w-full p-3 bg-gray rounded-xl text-secondary text-base resize-none h-48 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <p className="text-xs text-gray-400 mt-1 text-right">
              {content.length}/1000
            </p>
          </div>
        </Card>

        <Button size="xl" fullWidth onClick={handleSubmit} disabled={submitting}>
          {submitting ? "등록 중..." : "문의 등록"}
        </Button>
      </div>
    </AuthGuard>
  );
}
