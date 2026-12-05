
import { getAuth } from "@/lib/auth";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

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

export async function GET() {
  try {
    // 1. Verify the student's login session.
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Please sign in to view your notifications." },
        { status: 401 }
      );
    }

    // 2. Connect to the D1 database.
    const { env } = getCloudflareContext();
    const db = env.questra_db;
    const userId = session.user.id;

    // 3. Retrieve this student's latest notifications.
    const [notificationsResult, unreadResult] = await Promise.all([
      db.prepare(`
        SELECT
          id,
          actorId,
          questId,
          type,
          title,
          message,
          isRead,
          createdAt
        FROM notifications
        WHERE userId = ?
        ORDER BY createdAt DESC
        LIMIT 50
      `)
        .bind(userId)
        .all<Notification>(),

      // 4. Count this student's unread notifications.
      db.prepare(`
        SELECT COUNT(*) AS unreadCount
        FROM notifications
        WHERE userId = ?
          AND isRead = 0
      `)
        .bind(userId)
        .first<{ unreadCount: number }>(),
    ]);

    return NextResponse.json(
      {
        notifications: notificationsResult.results,
        unreadCount: unreadResult?.unreadCount ?? 0,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to retrieve notifications:", error);

    return NextResponse.json(
      { error: "Something went wrong while retrieving notifications." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    // 1. Verify the student's login session.
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Please sign in to update notifications." },
        { status: 401 }
      );
    }

    // 2. Validate the request body.
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    if (
      typeof body !== "object" ||
      body === null ||
      !("notificationId" in body) ||
      typeof body.notificationId !== "string" ||
      body.notificationId.trim().length === 0
    ) {
      return NextResponse.json(
        { error: "A valid notificationId is required." },
        { status: 400 }
      );
    }

    // 3. Connect to the D1 database.
    const { env } = getCloudflareContext();
    const db = env.questra_db;
    const userId = session.user.id;

    // 4. Mark only this student's notification as read.
    const result = await db.prepare(`
      UPDATE notifications
      SET isRead = 1
      WHERE id = ?
        AND userId = ?
    `)
      .bind(body.notificationId.trim(), userId)
      .run();

    if (result.meta.changes === 0) {
      return NextResponse.json(
        { error: "Notification not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Notification marked as read." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to update notification:", error);

    return NextResponse.json(
      { error: "Something went wrong while updating the notification." },
      { status: 500 }
    );
  }
}