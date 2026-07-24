"use client";

import { useEffect } from "react";
import AuthGuard from "@/components/layout/AuthGuard";
import Header from "@/components/layout/Header";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { useNoticeStore } from "@/stores/noticeStore";

export default function AnnouncementsPage() {
  const { announcements, hydrate, isLoading } = useNoticeStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <AuthGuard>
      <div className="page-container">
        <Header title="공지사항" />

        <p className="text-sm text-gray-500 mb-6 -mt-2">
          서비스 공지와 안내를 확인하세요.
        </p>

        {isLoading ? (
          <p className="text-sm text-gray-400 text-center py-8">불러오는 중...</p>
        ) : announcements.length === 0 ? (
          <EmptyState
            emoji="📢"
            title="등록된 공지가 없어요"
            description="새 공지가 올라오면 여기에 표시됩니다."
          />
        ) : (
          <div className="space-y-3">
            {announcements.map((a) => (
              <Card key={a.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex gap-2 mb-1">
                      {a.isPinned && (
                        <span className="text-xs bg-primary px-2 py-0.5 rounded-full font-bold">
                          고정
                        </span>
                      )}
                    </div>
                    <p className="font-bold text-secondary">{a.title}</p>
                    <p className="text-sm text-secondary/80 mt-2 leading-relaxed whitespace-pre-wrap">
                      {a.content}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
