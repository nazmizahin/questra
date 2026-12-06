
"use client";

import { useEffect, useState } from "react";

type Conversation = {
  unreadCount: number;
};

type ConversationsResponse = {
  conversations?: Conversation[];
};

export default function UnreadMessageBadge() {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function fetchUnreadMessages() {
      try {
        const response = await fetch("/api/conversations");

        if (!response.ok) return;

        const data =
          (await response.json()) as ConversationsResponse;

        const totalUnread = (data.conversations ?? []).reduce(
          (total, conversation) =>
            total + Number(conversation.unreadCount || 0),
          0
        );

        if (isMounted) {
          setUnreadCount(totalUnread);
        }
      } catch (error) {
        console.error("Failed to fetch unread messages:", error);
      }
    }

    fetchUnreadMessages();

    const interval = setInterval(fetchUnreadMessages, 15000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  if (unreadCount === 0) {
    return null;
  }

  return (
    <span
      className="ml-1 inline-flex min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-black leading-none text-white"
      aria-label={`${unreadCount} unread messages`}
    >
      {unreadCount > 99 ? "99+" : unreadCount}
    </span>
  );
}