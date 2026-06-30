"use client";

import Image from "next/image";
import { APP_NAME } from "@/lib/constants";
import AdminNotificationBell from "./AdminNotificationBell";

interface HeaderProps {
  title?: string;
  showLogo?: boolean;
  showAdminNotification?: boolean;
}

export default function Header({
  title,
  showLogo = !title,
  showAdminNotification = false,
}: HeaderProps) {
  return (
    <header className="flex items-center justify-between py-3 px-1 gap-2">
      <div className="flex items-center gap-2.5 min-w-0">
        {showLogo && (
          <Image
            src="/icons/icon-48x48.png"
            alt=""
            width={36}
            height={36}
            className="rounded-xl shrink-0"
            priority
          />
        )}
        <h1 className="text-2xl font-bold text-secondary truncate">
          {title || APP_NAME}
        </h1>
      </div>
      {showAdminNotification && <AdminNotificationBell />}
    </header>
  );
}
