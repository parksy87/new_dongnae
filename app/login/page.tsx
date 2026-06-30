"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Image from "next/image";
import Button from "@/components/ui/Button";
import { useAuthStore } from "@/stores/authStore";
import {
  APP_NAME,
  APP_SLOGAN,
  APP_SUB_SLOGAN,
  MOCK_LOGIN,
  MOCK_ADMIN_LOGIN,
} from "@/lib/constants";
import { toastError } from "@/stores/toastStore";

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, mockLogin } = useAuthStore();
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/");
    }
  }, [isLoading, isAuthenticated, router]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const ok = mockLogin(id, password);
    if (ok) {
      router.replace("/");
    } else {
      toastError("아이디 또는 비밀번호가 올바르지 않습니다.");
    }
    setSubmitting(false);
  };

  if (isLoading || isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-background">
      <div className="text-center mb-12">
        <Image
          src="/icons/icon-192x192.png"
          alt={APP_NAME}
          width={96}
          height={96}
          className="mx-auto mb-6 rounded-3xl shadow-lg"
          priority
        />
        <h1 className="text-3xl font-bold text-secondary mb-2">{APP_NAME}</h1>
        <p className="text-lg text-secondary/70 mb-1">{APP_SLOGAN}</p>
        <p className="text-sm text-gray-500">{APP_SUB_SLOGAN}</p>
      </div>

      <form onSubmit={handleLogin} className="w-full max-w-sm space-y-4">
        <div>
          <label className="text-sm font-bold text-secondary mb-2 block">
            아이디
          </label>
          <input
            type="text"
            value={id}
            onChange={(e) => setId(e.target.value)}
            className="w-full p-3 bg-gray rounded-xl text-secondary text-base focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="아이디"
            autoComplete="username"
          />
        </div>
        <div>
          <label className="text-sm font-bold text-secondary mb-2 block">
            비밀번호
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 bg-gray rounded-xl text-secondary text-base focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="비밀번호"
            autoComplete="current-password"
          />
        </div>

        <Button size="xl" fullWidth type="submit" disabled={submitting}>
          {submitting ? "로그인 중..." : "로그인"}
        </Button>

        <p className="text-xs text-gray-400 text-center">
          UI 목업: 일반 {MOCK_LOGIN.id}/{MOCK_LOGIN.password} · 관리자{" "}
          {MOCK_ADMIN_LOGIN.id}/{MOCK_ADMIN_LOGIN.password}
        </p>
      </form>

      <p className="text-xs text-gray-400 mt-8 text-center">
        로그인하면 서비스 이용약관 및 개인정보 처리방침에
        <br />
        동의하는 것으로 간주됩니다.
      </p>
    </div>
  );
}
