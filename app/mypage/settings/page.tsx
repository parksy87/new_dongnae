"use client";

import Link from "next/link";
import AuthGuard from "@/components/layout/AuthGuard";
import Header from "@/components/layout/Header";
import Card from "@/components/ui/Card";
import { ChevronRight } from "lucide-react";

export default function MyPageSettingsPage() {
  return (
    <AuthGuard>
      <div className="page-container">
        <Header title="설정" />
        <p className="text-sm text-gray-500 mb-6 -mt-2">
          약관 및 개인정보 안내입니다.
        </p>

        <Card padding="sm" className="mb-6">
          <Link
            href="/terms"
            className="flex items-center justify-between px-3 py-4 hover:bg-gray/50 transition-colors border-b border-gray-100"
          >
            <span className="font-medium text-secondary">이용약관</span>
            <ChevronRight size={18} className="text-gray-400" />
          </Link>
          <Link
            href="/privacy"
            className="flex items-center justify-between px-3 py-4 hover:bg-gray/50 transition-colors"
          >
            <span className="font-medium text-secondary">개인정보처리방침</span>
            <ChevronRight size={18} className="text-gray-400" />
          </Link>
        </Card>

        <Card className="text-sm text-gray-500 leading-relaxed">
          <p>
            출석 목표·랭킹 설정은 그누보드 연동(2차)에서 제공될 예정입니다.
          </p>
        </Card>
      </div>
    </AuthGuard>
  );
}
