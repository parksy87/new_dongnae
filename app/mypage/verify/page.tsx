"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "@/components/layout/AuthGuard";
import Header from "@/components/layout/Header";
import Tabs from "@/components/ui/Tabs";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import VerificationListItem from "@/components/verify/VerificationListItem";
import { useAuthStore } from "@/stores/authStore";
import { useVerificationStore } from "@/stores/verificationStore";
import { PenLine } from "lucide-react";

export default function MyVerificationPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { refreshForUser, getByUser, getPending } = useVerificationStore();
  const isAdmin = user?.isAdmin;

  const [tab, setTab] = useState(isAdmin ? "admin" : "mine");

  useEffect(() => {
    if (!user) return;
    void refreshForUser(user.uid, !!user.isAdmin);
  }, [user, refreshForUser]);

  useEffect(() => {
    if (isAdmin) setTab("admin");
  }, [isAdmin]);

  const myPosts = user ? getByUser(user.uid) : [];
  const pendingPosts = getPending();

  const tabItems = isAdmin
    ? [
        { key: "admin", label: `승인 관리 (${pendingPosts.length})` },
        { key: "mine", label: "내 인증" },
      ]
    : [{ key: "mine", label: "내 인증" }];

  return (
    <AuthGuard>
      <div className="page-container">
        <Header title="인증 게시판" />

        {!isAdmin && (
          <p className="text-sm text-gray-500 mb-4 -mt-2">
            승인 대기 중인 글만 수정할 수 있습니다. 승인 후 변경은 문의하기로
            요청해 주세요.
          </p>
        )}

        {isAdmin && (
          <Tabs
            items={tabItems}
            activeKey={tab}
            onChange={setTab}
            className="mb-6"
          />
        )}

        {!isAdmin && (
          <Button
            size="lg"
            fullWidth
            className="mb-6 flex items-center gap-2"
            onClick={() => router.push("/verify/new")}
          >
            <PenLine size={20} />
            새 인증 작성
          </Button>
        )}

        {tab === "admin" && isAdmin && (
          <div>
            <h3 className="text-base font-bold text-secondary mb-4">
              승인 대기 목록
            </h3>
            {pendingPosts.length === 0 ? (
              <EmptyState
                emoji="✅"
                title="승인 대기 글이 없어요"
                description="새 인증 글이 올라오면 여기에 표시됩니다."
              />
            ) : (
              <div className="space-y-4">
                {pendingPosts.map((post) => (
                  <VerificationListItem
                    key={post.id}
                    post={post}
                    href={`/verify/${post.id}`}
                    showAuthor
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "mine" && (
          <div>
            <h3 className="text-base font-bold text-secondary mb-4">내 인증 글</h3>

            {myPosts.length === 0 ? (
              <EmptyState
                emoji="📝"
                title="인증 글이 없어요"
                description="홈에서 인증하기를 눌러 첫 글을 작성해 보세요."
                action={
                  <Button size="md" onClick={() => router.push("/verify/new")}>
                    인증하기
                  </Button>
                }
              />
            ) : (
              <div className="space-y-4">
                {myPosts.map((post) => (
                  <VerificationListItem
                    key={post.id}
                    post={post}
                    href={`/verify/${post.id}`}
                  />
                ))}
              </div>
            )}

            {isAdmin && (
              <div className="mt-8">
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => router.push("/verify/new")}
                >
                  테스트용 인증 작성
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
