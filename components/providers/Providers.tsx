"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/authStore";
import AppSplash from "@/components/layout/AppSplash";
import ToastContainer from "@/components/ui/ToastContainer";

export default function Providers({ children }: { children: React.ReactNode }) {
  const hydrate = useAuthStore((s) => s.hydrate);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    void hydrate();
    const timer = setTimeout(() => setShowSplash(false), 1500);
    return () => clearTimeout(timer);
  }, [hydrate]);

  return (
    <>
      {showSplash && <AppSplash />}
      {children}
      <ToastContainer />
    </>
  );
}
