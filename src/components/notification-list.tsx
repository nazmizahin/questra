
"use client";

import { useEffect, useState } from "react";

type Notification = {
  id: string;
  actorId: string | null;
  questId: string | null;
  type: string;
  title: string;
  message: string;
  isRead: number;
  createdAt: number;
};
type NotificationResponse = {
  notifications: Notification[];
  unreadCount: number;
};

function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function NotificationList() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function loadNotifications() {
    try {
      setError("");

      const response = await fetch("/api/notifications");

      if (!response.ok) {
        throw new Error("Unable to load your notifications.");
      }

      const data: NotificationResponse = await response.json();

        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  async function markAsRead(notificationId: string) {
    try {
      setUpdatingId(notificationId);
      setError("");

      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ notificationId }),
      });

      if (!response.ok) {
        throw new Error("Unable to mark notification as read.");
      }

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === notificationId
            ? { ...notification, isRead: 1 }
            : notification
        )
      );

      setUnreadCount((current) => Math.max(0, current - 1));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
        Loading your notifications...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-gray-500">
          You have{" "}
          <span className="font-bold text-[#659b2c]">
            {unreadCount} unread
          </span>{" "}
          notifications.
        </p>

        <button
          onClick={loadNotifications}
          className="rounded-full border border-gray-200 px-4 py-2 text-xs font-bold text-gray-600 transition hover:bg-gray-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {notifications.length > 0 ? (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <article
              key={notification.id}
              className={`rounded-2xl border p-5 transition ${
                notification.isRead === 0
                  ? "border-[#d8e9bd] bg-white"
                  : "border-gray-200 bg-white/70"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-1.5 shrink-0">
                  <span
                    className={`block h-2.5 w-2.5 rounded-full ${
                      notification.isRead === 0
                        ? "bg-[#91c93e]"
                        : "bg-gray-300"
                    }`}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-bold text-[#192b20]">
                      {notification.title}
                    </h3>

                    {notification.isRead === 0 && (
                      <span className="rounded-full bg-[#eaf7d8] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#598b20]">
                        New
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    {notification.message}
                  </p>

                  <p className="mt-3 text-xs text-gray-400">
                    {formatDate(notification.createdAt)}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {notification.questId && (
                      <a
                        href={`/quests/${notification.questId}`}
                        className="rounded-full bg-[#192b20] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#314c38]"
                      >
                        View SideQuest →
                      </a>
                    )}

                    {notification.isRead === 0 && (
                      <button
                        onClick={() => markAsRead(notification.id)}
                        disabled={updatingId === notification.id}
                        className="rounded-full border border-gray-200 px-4 py-2 text-xs font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                      >
                        {updatingId === notification.id
                          ? "Updating..."
                          : "Mark as read"}
                      </button>
                    )}

                    {notification.isRead === 1 && (
                      <span className="text-xs font-medium text-gray-400">
                        Read
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
          <div className="text-4xl">🔔</div>

          <h3 className="mt-4 text-lg font-bold text-[#192b20]">
            No notifications yet
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Updates about your SideQuests will appear here.
          </p>
        </div>
      )}
    </div>
  );
}