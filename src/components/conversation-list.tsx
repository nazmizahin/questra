
"use client";

import { useEffect, useState } from "react";

type Conversation = {
  id: string;
  questId: string;
  questTitle: string;
  otherParticipantId: string;
  otherParticipantName: string;
  status: "active" | "cancelled" | "completed";
  lastMessage: string | null;
  lastMessageAt: number | null;
  unreadCount: number;
  updatedAt: number;
};

type ConversationsResponse = {
  conversations?: Conversation[];
  error?: string;
};

export default function ConversationList() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadConversations() {
      try {
        const response = await fetch("/api/conversations", {
          cache: "no-store",
        });

        const data = (await response.json()) as ConversationsResponse;

        if (!response.ok) {
          throw new Error(data.error || "Unable to load conversations.");
        }

        if (!cancelled) {
          setConversations(data.conversations || []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading conversations."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadConversations();

    return () => {
      cancelled = true;
    };
  }, []);

  function formatTime(timestamp: number | null) {
    if (!timestamp) return "";

    const date = new Date(timestamp);
    const now = new Date();

    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      });
    }

    return date.toLocaleDateString([], {
      day: "numeric",
      month: "short",
    });
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center">
        <p className="text-sm text-gray-500">Loading conversations...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white px-6 py-10 text-center">
        <p className="text-sm font-medium text-red-600">{error}</p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 rounded-full bg-[#c5f36b] px-5 py-2.5 text-sm font-bold text-[#192b20]"
        >
          Try again
        </button>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f1f8e7] text-3xl">
          💬
        </div>

        <h2 className="mt-5 text-lg font-bold text-[#192b20]">
          No conversations yet
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
          Conversations will appear here when a student is accepted for a
          SideQuest.
        </p>

        <a
          href="/activities"
          className="mt-5 inline-block rounded-full bg-[#c5f36b] px-6 py-3 text-sm font-bold text-[#192b20] transition hover:bg-[#b4e45a]"
        >
          Explore activities
        </a>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="divide-y divide-gray-100">
        {conversations.map((conversation) => (
          <a
            key={conversation.id}
            href={`/messages/${conversation.id}`}
            className="flex items-center gap-4 px-5 py-5 transition hover:bg-[#f9fbf6] sm:px-6"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#edf5df] text-lg font-black text-[#527b24]">
              {conversation.otherParticipantName
                ?.trim()
                .charAt(0)
                .toUpperCase() || "S"}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="truncate text-sm font-bold text-[#192b20]">
                  {conversation.otherParticipantName}
                </h3>

                <span className="shrink-0 text-xs text-gray-400">
                  {formatTime(
                    conversation.lastMessageAt || conversation.updatedAt
                  )}
                </span>
              </div>

              <p className="mt-1 truncate text-xs font-semibold text-[#77a92d]">
                {conversation.questTitle}
              </p>

              <p className="mt-1 truncate text-sm text-gray-500">
                {conversation.lastMessage || "No messages yet. Start chatting!"}
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-2">
              {conversation.unreadCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c5f36b] px-1.5 text-[10px] font-black text-[#192b20]">
                  {conversation.unreadCount > 99
                    ? "99+"
                    : conversation.unreadCount}
                </span>
              )}

              {conversation.status !== "active" && (
                <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                  {conversation.status}
                </span>
              )}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}