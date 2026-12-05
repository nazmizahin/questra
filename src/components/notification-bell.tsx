
"use client";

import { useCallback, useEffect, useState } from "react";

type NotificationResponse = {
  notifications: {
    id: string;
    isRead: number;
  }[];
  unreadCount: number;
};

export default function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);

  const loadUnreadCount = useCallback(async () => {
    try {
      const response = await fetch("/api/notifications");

      if (!response.ok) {
        return;
      }

      const data: NotificationResponse = await response.json();
      setUnreadCount(data.unreadCount);
    } catch (error) {
      console.error("Failed to load unread notifications:", error);
    }
  }, []);

  useEffect(() => {
    loadUnreadCount();

    window.addEventListener("focus", loadUnreadCount);

    return () => {
      window.removeEventListener("focus", loadUnreadCount);
    };
  }, [loadUnreadCount]);

  return (
    <a
      href="/notifications"
      aria-label={`Notifications, ${unreadCount} unread`}
      className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-lg transition hover:bg-gray-50"
    >
      <span aria-hidden="true">🔔</span>

      {unreadCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-black text-white">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      )}
    </a>
  );
}