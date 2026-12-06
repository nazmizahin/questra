
import { getAuth } from "@/lib/auth";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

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

export async function GET() {
  try {
    // 1. Verify the student's login session.
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Please sign in to view your messages." },
        { status: 401 }
      );
    }

    // 2. Connect to D1.
    const { env } = getCloudflareContext();
    const db = env.questra_db;
    const userId = session.user.id;

    // 3. Retrieve conversations belonging to this user.
    const result = await db.prepare(`
      SELECT
        conversations.id,
        conversations.questId,
        quests.title AS questTitle,

        CASE
          WHEN conversations.posterId = ? THEN conversations.applicantId
          ELSE conversations.posterId
        END AS otherParticipantId,

        CASE
          WHEN conversations.posterId = ? THEN applicant.name
          ELSE poster.name
        END AS otherParticipantName,

        conversations.status,
        conversations.updatedAt,

        (
          SELECT messages.body
          FROM messages
          WHERE messages.conversationId = conversations.id
          ORDER BY messages.createdAt DESC
          LIMIT 1
        ) AS lastMessage,

        (
          SELECT messages.createdAt
          FROM messages
          WHERE messages.conversationId = conversations.id
          ORDER BY messages.createdAt DESC
          LIMIT 1
        ) AS lastMessageAt,

        (
          SELECT COUNT(*)
          FROM messages
          WHERE messages.conversationId = conversations.id
            AND messages.senderId != ?
            AND messages.readAt IS NULL
        ) AS unreadCount

      FROM conversations

      INNER JOIN quests
        ON quests.id = conversations.questId

      INNER JOIN "user" AS poster
        ON poster.id = conversations.posterId

      INNER JOIN "user" AS applicant
        ON applicant.id = conversations.applicantId

      WHERE conversations.posterId = ?
         OR conversations.applicantId = ?

      ORDER BY
        COALESCE(
          (
            SELECT MAX(messages.createdAt)
            FROM messages
            WHERE messages.conversationId = conversations.id
          ),
          conversations.updatedAt
        ) DESC
    `)
      .bind(userId, userId, userId, userId, userId)
      .all<Conversation>();

    return NextResponse.json(
      {
        conversations: result.results,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to retrieve conversations:", error);

    return NextResponse.json(
      { error: "Something went wrong while retrieving your conversations." },
      { status: 500 }
    );
  }
}